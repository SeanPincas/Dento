import React, { useEffect, useRef, useState } from 'react'
import { HelpCircle } from 'lucide-react'

// A small "?" beside a heading. Tap or focus it for a one-line explanation;
// it closes on Escape or a click elsewhere.
const HintButton = ({ label = 'What do I do here?', children }) => {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span className='admin-hint' ref={wrap}>
      <button
        type='button'
        className='admin-hint-btn'
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <HelpCircle size={17} aria-hidden='true' />
      </button>
      {open && <span className='admin-hint-bubble' role='tooltip'>{children}</span>}
    </span>
  )
}

export default HintButton
