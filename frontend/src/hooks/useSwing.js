import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../utils/motion'

// Degrees, dying down like something hung on a cord.
const SWAY = [0, 16, -12, 8, -5, 2, 0]

// Gives the element a push whenever one of "triggers" changes, not on first
// load. Uses "rotate", so hover and open transforms are left as they are.
export const useSwing = (triggers) => {
  const ref = useRef(null)
  const before = useRef(triggers.join())
  const now = triggers.join()

  useEffect(() => {
    if (before.current === now) return
    before.current = now
    const node = ref.current
    if (!node?.animate || prefersReducedMotion()) return
    node.getAnimations().filter((animation) => animation.id === 'swing').forEach((animation) => animation.cancel())
    node.animate(SWAY.map((angle) => ({ rotate: `${angle}deg` })), { id: 'swing', duration: 1100, easing: 'ease-in-out' })
  }, [now])

  return ref
}
