import { formatPrice } from '../../utils/format'
import { ROOT, treeAnswer } from './tree'

// The browser's copy of the kitchen helper, used when the server assistant is
// off or unreachable. It reads the same live menu the page already has, and
// runs the same conversation network — the one thing it cannot see from here
// is how often a dish has been ordered, which it says rather than guessing.
export const OPENING = ROOT

export const answer = (question, { food_list = [], cartCount = 0 } = {}) =>
  treeAnswer(question, { dishes: food_list, cartCount, money: formatPrice })
  ?? {
    text: 'I can look up a dish, tell you what is in it, or help you pick something. Try naming a dish, or choose one of these.',
    options: ROOT.options,
  }
