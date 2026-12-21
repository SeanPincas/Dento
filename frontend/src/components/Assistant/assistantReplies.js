import { formatPrice } from '../../utils/format'

// Stand-in answers until the backend assistant lands (Phase 3 of
// context/ai-assistant-plan.md). Everything here reads the real menu, and a
// dish without kitchen-card data says so rather than guessing — the same rule
// the server will follow.
export const OPENING = {
  text: 'Good evening. What are you after tonight?',
  options: ['Something light', 'Something filling', 'Dessert', 'Just browsing'],
}

const lower = (text) => text.toLowerCase()
const priceOf = (dish) => Number(dish.price) || 0
const kcalOf = (dish) => Number(dish?.nutrition?.kcal)

const findDish = (dishes, text) => {
  const q = lower(text)
  return dishes.find((d) => q.includes(lower(d.name)))
    ?? dishes.find((d) => lower(d.name).split(' ').some((word) => word.length > 3 && q.includes(word)))
}

const listDishes = (dishes) => dishes.map((d) => `${d.name} (${formatPrice(d.price)})`).join(', ')

// What the kitchen has listed for a dish, or an honest blank.
const describe = (dish) => {
  const parts = []
  if (dish.ingredients?.length) parts.push(`Made with ${dish.ingredients.join(', ')}.`)
  if (dish.allergens?.length) parts.push(`Contains ${dish.allergens.join(', ')}.`)
  if (dish.preparation) parts.push(`It is ${dish.preparation}.`)
  const kcal = kcalOf(dish)
  const iron = Number(dish?.nutrition?.iron)
  const nums = []
  if (Number.isFinite(kcal)) nums.push(`${kcal} kcal`)
  if (Number.isFinite(iron)) nums.push(`${iron} mg iron`)
  if (nums.length) parts.push(`Per serving the kitchen lists ${nums.join(' and ')}.`)
  if (!parts.length) return 'The kitchen has not listed what goes into it yet.'
  return parts.join(' ')
}

const CARE = 'I can only tell you what is in the dishes, so check with your doctor or dietitian about what suits you.'
const HEALTH = /diabet|anemi|anaemi|pregnan|blood sugar|cholesterol|heart|allerg|gluten|lactose/

const cheapestFirst = (dishes) => [...dishes].sort((a, b) => priceOf(a) - priceOf(b))
const lightestFirst = (dishes) => [...dishes]
  .filter((d) => Number.isFinite(kcalOf(d)))
  .sort((a, b) => kcalOf(a) - kcalOf(b))

// One answer: { text, options, dish }.
export const answer = (question, { food_list = [], cartCount = 0 } = {}) => {
  const q = lower(question.trim())
  const dish = findDish(food_list, q)
  const follow = ['What is in it?', 'Anything else light?', 'Where is my order?']

  if (!q) return OPENING

  if (/order|delivery|track/.test(q) && !dish) {
    return { text: 'Your orders live under My Orders — the tracker there moves from Preparing to On the way to Delivered as the kitchen updates it.', options: ['Show the menu', 'Delivery fee'] }
  }

  if (/cart|slip|basket/.test(q)) {
    return { text: cartCount ? `Your slip has ${cartCount} ${cartCount === 1 ? 'dish' : 'dishes'} on it right now.` : 'Your order slip is empty so far.', options: ['Something light', 'What is popular?'] }
  }

  if (dish && /what(?: is|'s)? in|ingredient|contain|allergen|nutri|calorie|kcal|iron|healthy/.test(q)) {
    const text = describe(dish)
    return { text: HEALTH.test(q) ? `${text} ${CARE}` : text, dish, options: ['Add it to my order', 'Anything else light?'] }
  }

  if (dish) {
    return { text: `${dish.name} is ${formatPrice(dish.price)}, from our ${dish.category}. ${describe(dish)}`, dish, options: ['Add it to my order', 'What is in it?'] }
  }

  if (/light|diabet|sugar|low|anemi|anaemi|iron|healthy|vegetarian|vegan/.test(q)) {
    const light = lightestFirst(food_list)
    const pick = light[0] ?? cheapestFirst(food_list)[0]
    if (!pick) return { text: 'The menu is still loading — give me a moment.', options: OPENING.options }
    // Only dishes genuinely near the lightest, so a 520 kcal sandwich never
    // reads as "close behind" a 20 kcal salad.
    const near = Number.isFinite(kcalOf(pick)) ? kcalOf(pick) * 2.5 : Infinity
    const rest = light.slice(1).filter((d) => kcalOf(d) <= near).slice(0, 2)
    const text = `${pick.name} is the lightest I can see on the menu${Number.isFinite(kcalOf(pick)) ? ` at ${kcalOf(pick)} kcal` : ''}.${rest.length ? ` ${listDishes(rest)} ${rest.length === 1 ? 'is' : 'are'} close behind.` : ''}`
    return { text: HEALTH.test(q) ? `${text} ${CARE}` : text, dish: pick, options: follow }
  }

  if (/filling|hungry|big|full/.test(q)) {
    const pick = [...food_list].sort((a, b) => (kcalOf(b) || priceOf(b)) - (kcalOf(a) || priceOf(a)))[0]
    return pick
      ? { text: `${pick.name} is the most filling of what the kitchen has listed, at ${formatPrice(pick.price)}.`, dish: pick, options: follow }
      : OPENING
  }

  if (/dessert|sweet|cake/.test(q)) {
    const sweets = food_list.filter((d) => /cake|dessert|sweet/i.test(d.category))
    return sweets.length
      ? { text: `For something sweet: ${listDishes(sweets.slice(0, 3))}.`, dish: sweets[0], options: ['What is in it?', 'Add it to my order'] }
      : { text: 'There is nothing in the dessert categories at the moment.', options: OPENING.options }
  }

  if (/popular|best|recommend|browsing|good/.test(q)) {
    const best = [...food_list].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))[0]
    return best
      ? { text: `${best.name} is our best rated at the moment, ${formatPrice(best.price)}.`, dish: best, options: follow }
      : OPENING
  }

  if (/fee|price|cost|how much/.test(q)) {
    return { text: 'Delivery is a flat fee added at checkout, and every dish price on the menu is what you pay.', options: ['Something light', 'What is popular?'] }
  }

  return {
    text: 'I can look up a dish, tell you what is in it, or help you pick something. Try naming a dish, or choose one of these.',
    options: OPENING.options,
  }
}
