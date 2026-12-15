import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Opening another page starts at its top (React Router keeps the old scroll
// position otherwise, e.g. Checkout opened the delivery page at the footer).
// Back/forward keep the browser's own position. Runs before paint, so jumps
// to a section made right after navigating (Menu, Contact us, a located
// dish) still happen afterwards.
const ScrollToTop = () => {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export default ScrollToTop
