import React from 'react'
import { Lock } from 'lucide-react'
import { HEAT_LABELS, NUTRIENTS, PREPARATIONS } from '../utils/dishFacts'
import TagInput from './TagInput'
import SelectMenu from './SelectMenu'
import ServingField from './ServingField'
import { previewFacts, useIngredientTable } from '../hooks/useIngredientTable'

// Read-only: what the ingredients above add up to. Allergens, diet, nutrients
// and watch flags are never typed in — they come from the ingredient table on
// the server, so correcting soy sauce once corrects every dish that uses it.
// Shown as plain text, never as pills, so nothing here looks clickable.
const Derived = ({ label, items, empty, warn = false }) => (
  <>
    <dt>{label}</dt>
    <dd className={warn && items.length ? 'is-warn' : undefined}>
      {items.length ? items.join(' · ') : <em>{empty}</em>}
    </dd>
  </>
)

const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1)

// The kitchen card: what the dish is made of, who can eat it and what it
// gives. The AI assistant answers from these fields only, so a blank one
// means "not listed" — never zero.
const DishFactsFields = ({ facts, onChange, disabled }) => {
  const set = (key, value) => onChange({ ...facts, [key]: value })
  const table = useIngredientTable()
  const derived = previewFacts(table, facts)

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
          <TagInput
            tags={facts.ingredients}
            onChange={(v) => set('ingredients', v)}
            placeholder='salmon, sushi rice, nori — Enter after each'
            disabled={disabled}
            suggestions={table ? Object.keys(table.ingredients) : []}
          />
          {derived?.unknown.length > 0 && (
            <em className='admin-sf-note is-warn'>
              Not in the ingredient table, so {derived.unknown.length === 1 ? 'it adds' : 'they add'} nothing below: {derived.unknown.join(', ')}
            </em>
          )}
        </span>
      </div>

      {derived && (
        <section className='admin-derived' aria-label='Worked out from the ingredients'>
          <header>
            <Lock size={13} aria-hidden='true' />
            <strong>Worked out for you</strong>
            <small>Read only — change “Made of” to update</small>
          </header>
          <dl>
            <Derived label='Allergens' items={derived.allergens} empty='None, from these ingredients' warn />
            <Derived label='Diet' items={derived.diet} empty='Nothing it qualifies for' />
            <Derived label='Watch' items={derived.watch} empty='Nothing flagged' warn />
            <Derived label='Brings' items={derived.nutrients} empty='Add ingredients to see this' />
          </dl>
        </section>
      )}

      <div className='admin-sf-pair'>
        <div className='admin-sf-row'>
          <span>Cooked</span>
          <span className='admin-sf-line is-control'>
            <SelectMenu
              label='Preparation'
              value={facts.preparation}
              options={[['', 'Not set'], ...PREPARATIONS.map((p) => [p, sentence(p)])]}
              onChange={(v) => set('preparation', v)}
              disabled={disabled}
            />
          </span>
        </div>

        <div className='admin-sf-row'>
          <span>Heat</span>
          <span className='admin-sf-line is-control'>
            <SelectMenu
              label='Heat'
              value={facts.heat}
              options={HEAT_LABELS.map((text, level) => [level, text])}
              onChange={(v) => set('heat', v)}
              disabled={disabled}
            />
          </span>
        </div>
      </div>

      <div className='admin-sf-row'>
        <span>Serving</span>
        <span className='admin-sf-line is-control is-serving'>
          <ServingField value={facts.servingNote} onChange={(v) => set('servingNote', v)} disabled={disabled} />
        </span>
      </div>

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
            className='admin-nutrition-source admin-box-input'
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
