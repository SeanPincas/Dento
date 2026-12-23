// Sorting and filtering for the Dishes page.
export const SORTS = [
  ['az', 'Name: A to Z'],
  ['za', 'Name: Z to A'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
  ['best', 'Rating: high to low'],
  ['worst', 'Rating: low to high'],
]

export const DEFAULT_RATING = 4
export const ratingOf = (dish) => (Number.isFinite(Number(dish.rating)) ? Number(dish.rating) : DEFAULT_RATING)
const priceOf = (dish) => Number(dish.price) || 0
const byName = (a, b) => a.name.localeCompare(b.name)

const COMPARE = {
  az: byName,
  za: (a, b) => byName(b, a),
  low: (a, b) => priceOf(a) - priceOf(b) || byName(a, b),
  high: (a, b) => priceOf(b) - priceOf(a) || byName(a, b),
  best: (a, b) => ratingOf(b) - ratingOf(a) || byName(a, b),
  worst: (a, b) => ratingOf(a) - ratingOf(b) || byName(a, b),
}

export const sortDishes = (dishes, key) => [...dishes].sort(COMPARE[key] ?? COMPARE.az)

// Empty ends of the price range mean "no limit on this side".
export const inPriceRange = (dish, { min, max }) => {
  const price = priceOf(dish)
  return (!min || price >= Number(min)) && (!max || price <= Number(max))
}

export const priceBounds = (dishes) => {
  if (!dishes.length) return { lowest: 0, highest: 0 }
  const prices = dishes.map(priceOf)
  return { lowest: Math.min(...prices), highest: Math.max(...prices) }
}
