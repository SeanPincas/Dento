import React, { useState } from 'react'
import { X } from 'lucide-react'

// Free-text chips: type and press Enter (or comma) to add, × or Backspace to
// remove. Used for a dish's ingredients.
const TagInput = ({ tags, onChange, placeholder, disabled, max = 40 }) => {
  const [draft, setDraft] = useState('')

  const add = (text) => {
    const value = text.trim().replace(/,$/, '').slice(0, 60)
    if (!value || tags.length >= max) return
    if (!tags.some((t) => t.toLowerCase() === value.toLowerCase())) onChange([...tags, value])
    setDraft('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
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
        placeholder={tags.length ? '' : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        aria-label={placeholder}
      />
    </div>
  )
}

export default TagInput
