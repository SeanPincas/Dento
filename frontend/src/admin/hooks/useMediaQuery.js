import { useEffect, useState } from 'react'

// True while the CSS media query matches, so a page can render a different
// component (not just different styles) on phones and tablets.
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false)

  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = (e) => setMatches(e.matches)
    setMatches(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])

  return matches
}

// Below this width the orders page drops the preview panel and shows a
// tappable list with a bottom sheet instead (admin.css uses the same number).
export const useIsCompact = () => useMediaQuery('(max-width: 1599px)')
