import React from 'react'
import { ALLERGENS, DIETS, HEAT_LABELS, NUTRIENTS, PREPARATIONS } from '../utils/dishFacts'
import TagInput from './TagInput'

const Chips = ({ options, chosen, onToggle, disabled, label }) => (
  <span className='admin-chips' role='group' aria-label={label}>
    {options.map((option) => {
      const on = chosen.includes(option)
      return (
        <button
          key={option}
          type='button'
          className={`admin-chip${on ? ' is-on' : ''}`}
          aria-pressed={on}
          disabled={disabled}
          onClick={() => onToggle(on ? chosen.filter((c) => c !== option) : [...chosen, option])}
        >
          {option}
        </button>
      )
    })}
  </span>
)

// The kitchen card: what the dish is made of, who can eat it and what it
// gives. The AI assistant answers from these fields only, so a blank one
// means "not listed" — never zero.
const DishFactsFields = ({ facts, onChange, disabled }) => {
  const set = (key, value) => onChange({ ...facts, [key]: value })

  const setNutrient = (key, value) => {
    const next = { ...facts.nutrition }
    if (value === '') delete next[key]
    else next[key] = value
    onChange({ ...facts, nutrition: next })
  }

  return (
    <div className='admin-sf-facts'>
      <div className='admin-sf-row'>
        <span>Made of</span>
        <span className='admin-sf-line is-tags'>
          <TagInput tags={facts.ingredients} onChange={(v) => set('ingredients', v)} placeholder='salmon, sushi rice, nori — Enter after each' disabled={disabled} />
        </span>
      </div>

      <div className='admin-sf-row'>
        <span>Allergens</span>
        <span className='admin-sf-line is-chips'>
          <Chips options={ALLERGENS} chosen={facts.allergens} onToggle={(v) => set('allergens', v)} disabled={disabled} label='Allergens' />
        </span>
      </div>

      <div className='admin-sf-row'>
        <span>Diet</span>
        <span className='admin-sf-line is-chips'>
          <Chips options={DIETS} chosen={facts.diet} onToggle={(v) => set('diet', v)} disabled={disabled} label='Diet' />
        </span>
      </div>

      <div className='admin-sf-row'>
        <span>Cooked</span>
        <span className='admin-sf-line is-chips'>
          <Chips options={PREPARATIONS} chosen={facts.preparation ? [facts.preparation] : []} onToggle={(v) => set('preparation', v.find((x) => x !== facts.preparation) ?? '')} disabled={disabled} label='Preparation' />
        </span>
      </div>

      <div className='admin-sf-row'>
        <span>Heat</span>
        <span className='admin-sf-line is-chips'>
          <span className='admin-chips' role='group' aria-label='Heat'>
            {HEAT_LABELS.map((text, level) => (
              <button
                key={text}
                type='button'
                className={`admin-chip${facts.heat === level ? ' is-on' : ''}`}
                aria-pressed={facts.heat === level}
                disabled={disabled}
                onClick={() => set('heat', level)}
              >
                {text}
              </button>
            ))}
          </span>
        </span>
      </div>

      <label className='admin-sf-row'>
        <span>Serving</span>
        <span className='admin-sf-line'>
          <input
            value={facts.servingNote}
            onChange={(e) => set('servingNote', e.target.value)}
            placeholder='1 roll, 8 pieces · bowl, about 350 g'
            maxLength={120}
            disabled={disabled}
          />
        </span>
      </label>

      <div className='admin-sf-row is-top'>
        <span>Per serving</span>
        <span className='admin-sf-line is-nutrition'>
          <span className='admin-nutrition'>
            {NUTRIENTS.map(([key, label, unit]) => (
              <label key={key} className='admin-nutrient'>
                <small>{label}</small>
                <span>
                  <input
                    type='number'
                    min='0'
                    step='0.1'
                    inputMode='decimal'
                    value={facts.nutrition[key] ?? ''}
                    onChange={(e) => setNutrient(key, e.target.value)}
                    placeholder='—'
                    disabled={disabled}
                    aria-label={`${label} in ${unit}`}
                  />
                  <i>{unit}</i>
                </span>
              </label>
            ))}
          </span>
          <input
            className='admin-nutrition-source'
            value={facts.nutritionSource}
            onChange={(e) => set('nutritionSource', e.target.value)}
            placeholder='Where these numbers come from — e.g. estimated by the kitchen'
            maxLength={80}
            disabled={disabled}
          />
          <em className='admin-sf-note'>Leave a box empty when you don&apos;t know it. The assistant says it isn&apos;t listed rather than guessing.</em>
        </span>
      </div>
    </div>
  )
}

export default DishFactsFields
