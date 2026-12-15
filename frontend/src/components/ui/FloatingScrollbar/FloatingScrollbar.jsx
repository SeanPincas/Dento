import React, { useCallback, useEffect, useRef, useState } from 'react'
import './FloatingScrollbar.css'

const EDGE_GAP = 8      // px gap above and below the knob's travel
const IDLE_MS = 1200    // fade back to idle this long after scrolling stops
const ROLL_DEG_PER_PX = -0.25 // the roll turns (anticlockwise going down) as the page scrolls

// The page scrollbar as a small maki roll (public/scroll/maki-knob.webp) that
// floats over the page instead of taking a strip of width. The browser's own
// page scrollbar is hidden in index.css; wheel, keyboard, touch and trackpad
// scrolling are untouched. The roll shows where you are, turns as you scroll
// and can be dragged. It rides the right edge on every screen size;
// it stops above the bottom nav. Decorative for assistive tech.
//
// While scrolling, the knob is moved and turned directly (at most once per
// frame, with transforms) instead of through React state, so scrolling never
// re-renders it. State only changes when it appears/disappears or fades.
const FloatingScrollbar = () => {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState(false)
  const knobRef = useRef(null)
  const rollRef = useRef(null)
  const drag = useRef(null)
  const idleTimer = useRef(null)
  const frame = useRef(0)

  // Space the knob can travel in: the window minus the bottom nav (if shown).
  const travel = () => {
    const size = knobRef.current?.offsetHeight || 46
    const bottomNav = document.querySelector('.bottom-nav')?.offsetHeight || 0
    return { size, length: window.innerHeight - bottomNav - EDGE_GAP * 2 - size }
  }

  // Place and turn the knob for the current scroll position.
  const update = useCallback(() => {
    frame.current = 0
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    const canScroll = scrollable > 1
    setVisible(canScroll) // no re-render when unchanged
    const knob = knobRef.current
    if (!canScroll || !knob) return
    const progress = Math.min(1, Math.max(0, window.scrollY / scrollable))
    const top = EDGE_GAP + progress * Math.max(0, travel().length)
    knob.style.transform = `translate3d(0, ${top}px, 0)`
    if (rollRef.current) rollRef.current.style.transform = `rotate(${window.scrollY * ROLL_DEG_PER_PX}deg)`
  }, [])

  // Many scroll events can fire per frame; handle them once per frame.
  const scheduleUpdate = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(update)
  }, [update])

  useEffect(() => {
    const onScroll = () => {
      scheduleUpdate()
      setActive(true) // no re-render while already active
      clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(() => setActive(false), IDLE_MS)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    // Page length changes as menus, images and dishes load.
    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(document.body)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', scheduleUpdate)
      observer.disconnect()
      clearTimeout(idleTimer.current)
      cancelAnimationFrame(frame.current)
    }
  }, [update, scheduleUpdate])

  // The knob only exists once the page can scroll; place it as soon as it
  // appears, using its real size (it differs per screen size).
  useEffect(() => { if (visible) update() }, [visible, update])

  const onPointerDown = (e) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startY: e.clientY, startScroll: window.scrollY }
  }

  const onPointerMove = (e) => {
    if (!drag.current) return
    const { length } = travel()
    const scrollable = document.documentElement.scrollHeight - window.innerHeight
    if (length <= 0) return
    const delta = ((e.clientY - drag.current.startY) / length) * scrollable
    window.scrollTo({ top: drag.current.startScroll + delta, behavior: 'instant' })
  }

  const endDrag = () => { drag.current = null }

  if (!visible) return null

  return (
    <div
      ref={knobRef}
      className={`floating-scrollbar${active ? ' is-active' : ''}`}
      aria-hidden='true'
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <img ref={rollRef} src='/scroll/maki-knob.webp' alt='' draggable='false' />
    </div>
  )
}

export default FloatingScrollbar
