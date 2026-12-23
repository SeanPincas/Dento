import React, { useState } from 'react'
import { QUANTITIES, UNITS, formatServing, parseServing, unitName } from '../utils/serving'
import SelectMenu from './SelectMenu'

const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1)

// One box, two dropdowns: how many, and of what. "Custom" swaps in a text box
// for a serving the lists cannot say.
const ServingField = ({ value, onChange, disabled }) => {
  const parsed = parseServing(value)
  const [typing, setTyping] = useState(false)
  // A quantity picked before its unit waits here.
  const [pending, setPending] = useState(1)
  const custom = typing || (value !== '' && !parsed)
  const qty = parsed?.qty ?? pending
  const unit = custom ? 'custom' : parsed?.unit ?? ''

  const pickQty = (next) => {
    setPending(next)
    if (parsed) onChange(formatServing(next, parsed.unit))
  }

  const pickUnit = (next) => {
    setTyping(next === 'custom')
    if (parsed) setPending(parsed.qty)
    onChange(next === 'custom' || next === '' ? '' : formatServing(qty, next))
  }

  return (
    <>
      <span className='admin-compound'>
        <SelectMenu
          label='Serving quantity'
          value={custom ? '' : qty}
          options={QUANTITIES.map((n) => [n, String(n)])}
          onChange={pickQty}
          disabled={disabled || custom}
          placeholder='—'
        />
        <SelectMenu
          label='Served as'
          value={unit}
          options={[['', 'Not set'], ...UNITS.map(([one]) => [one, sentence(unitName(one, qty))]), ['custom', 'Custom…']]}
          onChange={pickUnit}
          disabled={disabled}
        />
      </span>
      {custom && (
        <input
          className='admin-box-input'
          value={value}
          onChange={(e) => {
            setTyping(true)
            onChange(sentence(e.target.value))
          }}
          placeholder='e.g. Bowl, about 350 g'
          aria-label='Custom serving'
          maxLength={120}
          disabled={disabled}
          autoFocus={typing}
        />
      )}
    </>
  )
}

export default ServingField
