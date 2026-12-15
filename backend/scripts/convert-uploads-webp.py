"""Makes a WebP copy of every dish photo in backend/uploads.

The site still asks for the original names (e.g. 1745300173557food_1.png,
as stored in the database); server.js answers with the .webp copy next to
it when there is one. Photos keep their size; only the file format changes
(the PNGs were ~185KB each, the WebP copies ~20-30KB).

New photos uploaded through the admin are converted to WebP in the browser
before upload, so this only needs running for older photos:
    python3 backend/scripts/convert-uploads-webp.py      (needs: pip install pillow)
"""
import os
from PIL import Image

UPLOADS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads')
QUALITY = 82

before = after = made = 0
for name in sorted(os.listdir(UPLOADS)):
    stem, ext = os.path.splitext(name)
    if ext.lower() not in ('.png', '.jpg', '.jpeg'):
        continue
    src = os.path.join(UPLOADS, name)
    dst = os.path.join(UPLOADS, stem + '.webp')
    before += os.path.getsize(src)
    if not os.path.exists(dst):
        with Image.open(src) as im:
            im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
            im.save(dst, 'WEBP', quality=QUALITY, method=6)
        made += 1
    after += os.path.getsize(dst)
print(f'{made} new WebP copies; photos {before / 1e6:.1f} MB as PNG/JPG -> {after / 1e6:.1f} MB as WebP')
