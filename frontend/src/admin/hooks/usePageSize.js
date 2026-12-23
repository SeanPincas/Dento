import { useEffect, useRef, useState } from 'react'

// How many tiles of at least `minWidth` fit across the element, so a page
// always fills whole rows however wide the window is.
export const usePageSize = (minWidth = 188, gap = 14, rows = 1) => {
  const ref = useRef(null)
  const [columns, setColumns] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => {
      // Phones get smaller tiles, so two still fit side by side.
      const width = el.clientWidth
      const min = width < 520 ? Math.min(minWidth, 150) : minWidth
      setColumns(Math.max(1, Math.floor((width + gap) / (min + gap))))
    }
    measure()
    if (!window.ResizeObserver) {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [minWidth, gap])

  return { ref, columns, pageSize: columns * rows }
}
