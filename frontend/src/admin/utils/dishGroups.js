import { menu_list } from '../../assets/assets'
import { CATEGORY_JP } from '../../utils/dishSearch'

// The menu's own category order, so the shelves read the same as the shop.
export const CATEGORIES = menu_list.map((m) => m.menu_name)

export const kanjiOf = (category) => CATEGORY_JP[category] ?? ''

export const matchesQuery = (dish, query) => {
  const q = query.trim().toLowerCase()
  return !q || `${dish.name} ${dish.category} ${dish.description}`.toLowerCase().includes(q)
}

// One shelf per category, in menu order; categories the menu doesn't list
// come after, and empty ones are dropped.
export const shelvesOf = (dishes) => {
  const byCategory = new Map(CATEGORIES.map((name) => [name, []]))
  dishes.forEach((dish) => {
    const name = dish.category || 'Other'
    if (!byCategory.has(name)) byCategory.set(name, [])
    byCategory.get(name).push(dish)
  })
  return [...byCategory]
    .filter(([, list]) => list.length)
    .map(([name, list]) => ({ name, jp: kanjiOf(name), dishes: list }))
}
