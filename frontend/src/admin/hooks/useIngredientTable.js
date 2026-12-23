import { useEffect, useState } from 'react'
import { api } from '../../services/api'

// The ingredient table, fetched once and shared by every dish slip in the
// session. It is served by the backend rather than bundled so there is only
// ever one copy of the rules (backend/config/ingredients.js).
let cache = null
let inFlight = null

export const useIngredientTable = () => {
  const [table, setTable] = useState(cache)

  useEffect(() => {
    if (cache) return undefined
    let alive = true
    inFlight = inFlight ?? api.ingredientTable()
    inFlight
      .then((data) => {
        if (data?.success) cache = data
        if (alive && cache) setTable(cache)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return table
}

const clean = (list) => [...new Set((list ?? []).map((x) => String(x).trim()).filter(Boolean))]

// Mirrors backend/utils/deriveFacts.js so the slip can show what an
// ingredient adds the moment it is typed, before anything is saved.
export const previewFacts = (table, { ingredients = [], preparation = '', extraWatch = [] } = {}) => {
  if (!table?.ingredients) return null
  const names = clean(ingredients)
  const rows = names.map((n) => table.ingredients[n.toLowerCase()]).filter(Boolean)
  const unknown = names.filter((n) => !table.ingredients[n.toLowerCase()])

  const nutrients = clean(rows.flatMap((r) => r.nutrients))
  return {
    allergens: clean(rows.flatMap((r) => r.allergens)),
    nutrients,
    watch: clean([
      ...rows.filter((r) => !r.seasoning).flatMap((r) => r.watch),
      ...(table.preparationWatch?.[String(preparation).toLowerCase()] ?? []),
      ...extraWatch,
    ]),
    diet: unknown.length
      ? []
      : [
        rows.length && rows.every((r) => r.vegan) ? 'vegan' : null,
        rows.length && rows.every((r) => r.vegetarian) ? 'vegetarian' : null,
        rows.length && rows.every((r) => !r.gluten) ? 'gluten-free' : null,
      ].filter(Boolean),
    sources: nutrients.reduce((map, nutrient) => {
      map[nutrient] = names.filter((n) => table.ingredients[n.toLowerCase()]?.nutrients.includes(nutrient))
      return map
    }, {}),
    unknown,
  }
}
