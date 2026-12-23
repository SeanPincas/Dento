// The lists the dish slip offers. Keep in step with backend/config/dishFacts.js:
// the server drops anything not on them.
export const ALLERGENS = ['fish', 'shellfish', 'egg', 'soy', 'wheat', 'sesame', 'peanut', 'tree nut', 'dairy']

export const DIETS = ['vegetarian', 'vegan', 'pescatarian', 'halal-friendly', 'contains pork', 'contains alcohol', 'contains raw fish']

export const PREPARATIONS = ['raw', 'grilled', 'deep-fried', 'pan-fried', 'steamed', 'simmered', 'baked', 'chilled', 'no-cook']

export const HEAT_LABELS = ['Not spicy', 'Mild', 'Spicy', 'Very spicy']

// Per serving. Blank is not zero: it means the kitchen has not listed it.
export const NUTRIENTS = [
  ['kcal', 'Calories', 'kcal'],
  ['protein', 'Protein', 'g'],
  ['carbs', 'Carbs', 'g'],
  ['sugar', 'Sugar', 'g'],
  ['fat', 'Fat', 'g'],
  ['sodium', 'Sodium', 'mg'],
  ['fibre', 'Fibre', 'g'],
  ['iron', 'Iron', 'mg'],
]

export const EMPTY_FACTS = {
  ingredients: [],
  heat: 0,
  preparation: '',
  servingNote: '',
  nutrition: {},
  nutritionSource: '',
}

// A dish from the API may predate these fields.
// Allergens and diet are not loaded or saved here: they are derived from the
// ingredients by the server (backend/config/ingredients.js) and shown in the
// slip read-only. Sending them back would freeze a copy in the database and
// the derivation could never correct it.
export const factsOf = (dish = {}) => ({
  ingredients: Array.isArray(dish.ingredients) ? dish.ingredients : [],
  heat: Number(dish.heat) || 0,
  preparation: dish.preparation ?? '',
  servingNote: (dish.servingNote ?? '').replace(/^./, (c) => c.toUpperCase()),
  nutrition: dish.nutrition && typeof dish.nutrition === 'object' ? dish.nutrition : {},
  nutritionSource: dish.nutritionSource ?? '',
})

// How much of the kitchen card is filled in, for the "3 of 5" hint.
export const factsFilled = (facts) => [
  facts.ingredients.length > 0,
  Boolean(facts.preparation),
  Boolean(facts.servingNote),
  Object.keys(facts.nutrition).length > 0,
].filter(Boolean).length

export const FACTS_PARTS = 4

// FormData carries text, so lists and the nutrition object travel as JSON.
export const appendFacts = (form, facts) => {
  form.append('ingredients', JSON.stringify(facts.ingredients))
  form.append('heat', String(facts.heat))
  form.append('preparation', facts.preparation)
  form.append('servingNote', facts.servingNote)
  form.append('nutrition', JSON.stringify(facts.nutrition))
  form.append('nutritionSource', facts.nutritionSource)
}
