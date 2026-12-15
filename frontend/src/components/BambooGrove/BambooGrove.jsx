import React, { useEffect, useRef, useState } from 'react'
import './BambooGrove.css'
import './BambooWind.css'
import { GROVE_LAYERS } from './groveLayers'

// Realistic bamboo groves framing the counter section and bursting up into
// the hero. Drawn by scripts/generate-bamboo.py, then split by
// scripts/build-bamboo-layers.py into a still picture (poles, branches, back
// leaves, shadows) and the front leaf clusters, packed in one sheet per side.
// Each cluster is a small tile that sways around its twig with a CSS
// transform, which the graphics card animates without redrawing anything
// (animating inside the old SVG redrew ~2,400 shapes every frame). The sway
// pauses while the groves are off screen.
const SIDES = ['left', 'right']

// Style for one leaf tile: where it sits, its pivot, and its piece of the sheet.
const tileStyle = (side, [left, top, width, height, pivotX, pivotY, sheetX, sheetY, tileW, tileH], [sheetW, sheetH]) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
  transformOrigin: `${pivotX}% ${pivotY}%`,
  backgroundImage: `url(/bamboo/grove-${side}-leaves.webp)`,
  backgroundSize: `${(sheetW / tileW) * 100}% ${(sheetH / tileH) * 100}%`,
  backgroundPosition: `${sheetW === tileW ? 0 : (sheetX / (sheetW - tileW)) * 100}% ${sheetH === tileH ? 0 : (sheetY / (sheetH - tileH)) * 100}%`,
})

const Grove = ({ side }) => {
  const layers = GROVE_LAYERS[side]
  return (
    <div className={`bamboo-grove bamboo-grove-${side}`} style={{ aspectRatio: `${layers.width} / ${layers.height}` }}>
      <img className='bamboo-grove-still' src={`/bamboo/grove-${side}.webp`} alt='' draggable='false' decoding='async' />
      {layers.clusters.map((cluster, i) => (
        <span key={i} className={`bamboo-leaf w${cluster[10]}`} style={tileStyle(side, cluster, layers.atlas)} />
      ))}
    </div>
  )
}

const BambooGrove = () => {
  const ref = useRef(null)
  const [onScreen, setOnScreen] = useState(true)

  // Pause the sway while the groves are off screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`bamboo-groves${onScreen ? '' : ' is-still'}`} aria-hidden='true'>
      {SIDES.map((side) => <Grove key={side} side={side} />)}
    </div>
  )
}

export default BambooGrove
