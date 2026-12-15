"""Turns the generated bamboo groves into fast-to-animate layers.

The groves from generate-bamboo.py are SVGs with ~2,400 shapes and blur
filters, whose leaves sway with CSS animations inside the SVG. Animating inside
an <img> SVG makes the browser redraw the whole picture every frame, which made
the page lag. This script renders, per side:

  public/bamboo/grove-<side>.webp         everything that doesn't move (poles,
                                          branches, blurred back leaves)
  public/bamboo/grove-<side>-leaves.webp  every swaying front leaf cluster,
                                          packed into one sheet
  src/components/BambooGrove/groveLayers.js  where each cluster sits, its
                                          pivot point and which wind motion it uses
  src/components/BambooGrove/BambooWind.css  the wind keyframes (from
                                          generate-bamboo.py's WIND_* settings)

The page then moves each cluster with CSS transforms, which the graphics card
does without redrawing. Needs: pip install playwright pillow, then
playwright install chromium. Run from the frontend folder:
    python3 scripts/build-bamboo-layers.py
"""
import importlib.util, io, json, os, re, sys
import xml.etree.ElementTree as ET
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.join(HERE, '..')
SCALE = 1.5          # static layer: 1.5x the SVG size (stays sharp on high-density screens)
LEAF_SCALE = 1.0     # leaf clusters: 1x (they are small and always moving, so softer is fine)
PAD = 4              # px kept around each cropped cluster
ATLAS_WIDTH = 2048
QUALITY = 74
LEAF_QUALITY = 64

spec = importlib.util.spec_from_file_location('gb', os.path.join(HERE, 'generate-bamboo.py'))
gb = importlib.util.module_from_spec(spec); spec.loader.exec_module(gb)

NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
q = lambda tag: f'{{{NS}}}{tag}'

def to_str(el):
    return ET.tostring(el, encoding='unicode')

def render(page, svg_text, w, h):
    page.set_viewport_size({'width': w, 'height': h})
    page.set_content(f"<html><body style='margin:0;background:transparent'>"
                     f"<div style='width:{w}px;height:{h}px'>{svg_text}</div></body></html>")
    page.wait_for_timeout(30)
    png = page.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
    return Image.open(io.BytesIO(png)).convert('RGBA')

def sized(root, w, h):
    root.set('width', str(w)); root.set('height', str(h))
    return root

def build(page, name, seed, mirror):
    src = gb.svg(seed, mirror=mirror)
    root = ET.fromstring(src)
    vb = [float(v) for v in root.get('viewBox').split()]
    vx, vy, vw, vh = vb
    W, H = round(vw * SCALE), round(vh * SCALE)
    defs = root.find(q('defs'))
    # The wind <style> is not needed in the rendered layers.
    style = defs.find(q('style'))
    if style is not None: defs.remove(style)
    groups = [c for c in root if c.tag == q('g')]
    front = groups[-1]                      # <g filter=leafShadow> holding the swaying clusters
    clusters = [c for c in front if c.tag == q('g')]

    # 1. Static layer: the same SVG, with the front clusters drawn only as their
    # soft shadow (the leaves themselves move, in step 2).
    shadow = ET.SubElement(defs, q('filter'), {'id': 'leafShadowOnly', 'x': '-20%', 'y': '-20%', 'width': '140%', 'height': '140%'})
    ET.SubElement(shadow, q('feGaussianBlur'), {'in': 'SourceAlpha', 'stdDeviation': '4'})
    ET.SubElement(shadow, q('feOffset'), {'dx': '5', 'dy': '8', 'result': 'b'})
    ET.SubElement(shadow, q('feFlood'), {'flood-color': '#0b1200', 'flood-opacity': '.4'})
    ET.SubElement(shadow, q('feComposite'), {'in2': 'b', 'operator': 'in'})
    front.set('filter', 'url(#leafShadowOnly)')
    static = render(page, to_str(sized(root, W, H)), W, H)
    for c in clusters: front.remove(c)
    del front.attrib['filter']   # clusters are drawn crisp, without the shadow
    static.save(os.path.join(FRONTEND, 'public', 'bamboo', f'{name}.webp'), 'WEBP', quality=QUALITY, method=6)

    # 2. Each cluster alone (keeping its leaf shadow), cropped to what it draws:
    # take the poles and branches out so only the cluster is drawn.
    for g in groups[:-1]: root.remove(g)
    LW, LH = round(vw * LEAF_SCALE), round(vh * LEAF_SCALE)
    items = []
    for c in clusters:
        variant = int(re.search(r'w(\d+)', c.get('class')).group(1))
        ox, oy = [float(v) for v in re.findall(r'(-?[\d.]+)px', c.get('style'))]
        del c.attrib['class']; del c.attrib['style']
        for g in list(front): front.remove(g)
        front.append(c)
        img = render(page, to_str(sized(root, LW, LH)), LW, LH)
        front.remove(c)
        box = img.getbbox()
        if not box: continue
        l, t, r, b = max(0, box[0]-PAD), max(0, box[1]-PAD), min(LW, box[2]+PAD), min(LH, box[3]+PAD)
        items.append({'img': img.crop((l, t, r, b)), 'l': l, 't': t, 'w': r-l, 'h': b-t, 'v': variant,
                      # pivot (twig start) in px of the rendered leaf canvas
                      'px': (ox - vx) * LEAF_SCALE, 'py': (oy - vy) * LEAF_SCALE})

    # 3. Pack the crops into one sheet (rows, tallest first), keep DOM order for drawing.
    order = sorted(range(len(items)), key=lambda i: -items[i]['h'])
    x = y = row_h = 0
    for i in order:
        it = items[i]
        if x + it['w'] > ATLAS_WIDTH: x, y, row_h = 0, y + row_h, 0
        it['ax'], it['ay'] = x, y
        x += it['w']; row_h = max(row_h, it['h'])
    atlas = Image.new('RGBA', (ATLAS_WIDTH, y + row_h), (0, 0, 0, 0))
    for it in items: atlas.paste(it['img'], (it['ax'], it['ay']))
    atlas.save(os.path.join(FRONTEND, 'public', 'bamboo', f'{name}-leaves.webp'), 'WEBP', quality=LEAF_QUALITY, method=6)

    pct = lambda a, b: round(a / b * 100, 3)
    return {
        'width': W, 'height': H,
        'atlas': [ATLAS_WIDTH, atlas.height],
        # [left%, top%, width%, height%, pivotX%, pivotY% (of the tile),
        #  sheetX, sheetY, tileWidth, tileHeight (px in the sheet), variant]
        'clusters': [[pct(it['l'], LW), pct(it['t'], LH), pct(it['w'], LW), pct(it['h'], LH),
                      pct(it['px'] - it['l'], it['w']), pct(it['py'] - it['t'], it['h']),
                      it['ax'], it['ay'], it['w'], it['h'], it['v']] for it in items],
    }

def wind_css():
    css = gb.wind_style(gb.WIND_CM_PER_S)
    css = css.replace('<style>', '').replace('</style>', '')
    css = re.sub(r'\.w(\d)\{', r'.bamboo-leaf.w\1{', css)
    css = css.replace('.w', '.bamboo-leaf.w').replace('.bamboo-leaf.bamboo-leaf.', '.bamboo-leaf.')
    return ('/* Generated by scripts/build-bamboo-layers.py from the wind settings in\n'
            '   generate-bamboo.py. Each leaf cluster sways around its twig. */\n'
            + css.replace('}', '}\n').replace('@media', '\n@media'))

if __name__ == '__main__':
    data = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        for name, seed, mirror in (('grove-left', gb.SEED_LEFT, False), ('grove-right', gb.SEED_RIGHT, True)):
            data[name.split('-')[1]] = build(page, name, seed, mirror)
            print('built', name, len(data[name.split('-')[1]]['clusters']), 'clusters')
        browser.close()
    out = os.path.join(FRONTEND, 'src', 'components', 'BambooGrove')
    with open(os.path.join(out, 'groveLayers.js'), 'w', encoding='utf-8') as fh:
        fh.write('// Generated by scripts/build-bamboo-layers.py. Do not edit by hand.\n'
                 '// Per side: rendered size, leaf sheet size, and each swaying cluster as\n'
                 '// [left%, top%, width%, height%, pivotX%, pivotY%, sheetX, sheetY, tileW, tileH, wind variant].\n'
                 f'export const GROVE_LAYERS = {json.dumps(data, separators=(",", ":"))}\n')
    with open(os.path.join(out, 'BambooWind.css'), 'w', encoding='utf-8') as fh:
        fh.write(wind_css())
    print('done')
