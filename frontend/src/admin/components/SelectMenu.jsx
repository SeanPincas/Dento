import React, { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

// Pick-one dropdown. Our own list, so the open menu matches the admin instead
// of the browser's. options: [[value, label]].
const SelectMenu = ({ value, options, onChange, disabled, label, placeholder = 'Choose…' }) => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listRef = useRef(null)
  const listId = useId()
  const selected = options.findIndex(([id]) => id === value)

  useEffect(() => {
    if (open) listRef.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const show = () => {
    setActive(Math.max(selected, 0))
    setOpen(true)
  }

  const choose = (index) => {
    onChange(options[index][0])
    setOpen(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return show()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + options.length) % options.length)
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'Escape' && open) {
      // Close the menu only, not the whole dialog.
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <span className='admin-select'>
      <button
        type='button'
        className='admin-select-box'
        role='combobox'
        aria-haspopup='listbox'
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={label}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span>{selected < 0 ? placeholder : options[selected][1]}</span>
        <ChevronDown size={16} aria-hidden='true' />
      </button>
      {open && (
        <ul className='admin-combo-list' id={listId} role='listbox' ref={listRef} onMouseDown={(e) => e.preventDefault()}>
          {options.map(([id, text], i) => (
            <li
              key={id}
              id={`${listId}-${i}`}
              role='option'
              aria-selected={i === selected}
              className={i === active ? 'is-active' : undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span>{text}</span>
              {i === selected && <Check size={14} aria-hidden='true' />}
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}

export default SelectMenu
