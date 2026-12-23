// A serving is stored as one line ("8 pieces"). The admin edits it as two
// dropdowns, a quantity and what it is served in or as.

export const QUANTITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

// [singular, plural]
export const UNITS = [
  ['cup', 'cups'], ['glass', 'glasses'],
  ['bowl', 'bowls'], ['small bowl', 'small bowls'], ['large bowl', 'large bowls'],
  ['bowl of pods', 'bowls of pods'], ['bowl with dipping sauce', 'bowls with dipping sauce'],
  ['plate', 'plates'], ['side plate', 'side plates'], ['plate with dipping sauce', 'plates with dipping sauce'],
  ['hot pot for one', 'hot pots for one'],
  ['slice', 'slices'], ['piece', 'pieces'], ['thick piece', 'thick pieces'], ['thin piece', 'thin pieces'],
  ['pressed piece', 'pressed pieces'], ['piece in broth', 'pieces in broth'], ['small ball', 'small balls'],
  ['rice ball', 'rice balls'], ['half', 'halves'], ['scoop', 'scoops'], ['pocket', 'pockets'],
  ['uncut roll', 'uncut rolls'], ['hand roll', 'hand rolls'], ['bun', 'buns'], ['cake', 'cakes'],
  ['fish-shaped cake', 'fish-shaped cakes'], ['filled pancake', 'filled pancakes'], ['skewer of 3', 'skewers of 3'],
]

const WORDS = { a: 1, an: 1, one: 1, two: 2 }

// Reads "a small bowl", "two halves" or "8 pieces". Null when it is something
// else, which the form then keeps as a custom line.
export const parseServing = (text) => {
  const match = /^(\d+|a|an|one|two)\s+(.+)$/i.exec(text.trim())
  if (!match) return null
  const qty = WORDS[match[1].toLowerCase()] ?? Number(match[1])
  const unit = UNITS.find((forms) => forms.includes(match[2].toLowerCase()))
  return unit && QUANTITIES.includes(qty) ? { qty, unit: unit[0] } : null
}

export const unitName = (unit, qty) => {
  const forms = UNITS.find(([one]) => one === unit)
  return forms ? forms[qty > 1 ? 1 : 0] : unit
}

export const formatServing = (qty, unit) => `${qty} ${unitName(unit, qty)}`
