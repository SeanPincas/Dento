import React, { useEffect, useId, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'

const same = (a, b) => a.toLowerCase() === b.toLowerCase()

// Chips with type-ahead: pick a suggestion or press Enter (or comma) to add,
// × or Backspace to remove. Used for a dish's ingredients. The list is our own
// because a native <datalist> cannot be styled.
const TagInput = ({ tags, onChange, placeholder, disabled, max = 40, suggestions = [] }) => {
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listRef = useRef(null)
  const listId = useId()

  const query = draft.trim().toLowerCase()
  // Names that start with what was typed come first.
  const matches = suggestions
    .filter((s) => !tags.some((t) => same(t, s)) && s.toLowerCase().includes(query))
    .sort((a, b) => Number(b.toLowerCase().startsWith(query)) - Number(a.toLowerCase().startsWith(query)) || a.localeCompare(b))
  const isNew = query !== '' && !suggestions.some((s) => same(s, query)) && !tags.some((t) => same(t, query))
  const options = isNew ? [...matches, draft.trim()] : matches
  const show = open && !disabled && suggestions.length > 0 && options.length > 0

  useEffect(() => {
    listRef.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' })
  }, [active, show])

  const add = (text) => {
    const value = text.trim().replace(/,$/, '').slice(0, 60)
    if (!value || tags.length >= max) return
    if (!tags.some((t) => same(t, value))) onChange([...tags, value])
    setDraft('')
    setActive(-1)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!show) return setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i < 0 && step < 0 ? options.length - 1 : (i + step + options.length) % options.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      add(show && options[active] ? options[active] : draft)
    } else if (e.key === ',') {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Escape' && show) {
      // Close the list only, not the whole dialog.
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div className='admin-combo'>
      <div className='admin-tags'>
        {tags.map((tag) => (
          <span key={tag} className='admin-tag'>
            {tag}
            <button type='button' disabled={disabled} onClick={() => onChange(tags.filter((t) => t !== tag))} aria-label={`Remove ${tag}`}>
              <X size={12} aria-hidden='true' />
            </button>
          </span>
        ))}
        <input
          value={draft}
          disabled={disabled}
          placeholder={tags.length ? 'Add ingredient…' : placeholder}
          onChange={(e) => {
            setDraft(e.target.value)
            setOpen(true)
            setActive(e.target.value.trim() ? 0 : -1)
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            setOpen(false)
            add(draft)
          }}
          role='combobox'
          aria-expanded={show}
          aria-controls={listId}
          aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
          aria-label={placeholder}
          autoComplete='off'
        />
      </div>
      {show && (
        <ul className='admin-combo-list' id={listId} role='listbox' ref={listRef} onMouseDown={(e) => e.preventDefault()}>
          {options.map((option, i) => (
            <li
              key={option}
              id={`${listId}-${i}`}
              role='option'
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseEnter={() => setActive(i)}
              onClick={() => add(option)}
            >
              <Plus size={13} aria-hidden='true' />
              {isNew && i === options.length - 1 ? <>Add “{option}” <small>not in the ingredient table</small></> : option}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default TagInput
