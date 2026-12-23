import { isCancelled, stepOf } from '../../utils/orders'

// "Where is my order" has to cover all three places a dish can be: picked here
// in the chat, on the slip waiting for payment, or paid and with the kitchen.
// Only the browser knows the first, so the answer is put together here.
const ASKING = /\b(?:my|current)\b.*\b(?:orders?|delivery|slip|cart|basket)\b|\bwhere(?:'s| is| are)?\b.*\b(?:order|food|delivery)\b|\btrack\b|\border (?:status|list|history)\b|\bon (?:the|my) (?:slip|cart)\b/i
const CHANGING = /\b(?:add|remove|delete|take|put|cancel|change|clear|drop|reduce|deduct|subtract|minus|decrease|lessen|confirm|less|fewer|don'?t|no more)\b/i

export const isOrderQuestion = (text) => ASKING.test(text) && !CHANGING.test(text)

// Asking to read the order back: "can I see the list?", "what did I pick",
// "show my total orders". Every word has to belong to such a request, so
// "show me the sushi list" or "list of pasta" still means the menu.
const REVIEW_WORDS = new Set(('a again all am are at bill basket been before can cart check chosen confirm confirmed confirming could current did dish dishes display do far first full have how i ive in is it items let list look may me much my need now of on order ordered orders our picked picks please pls read review see selected show slip so summary that the this to total view want status what whats whole would like added pick choose select').split(' '))
const NAMED = /\b(?:list|summary|picks|picked|selected|chosen|added|status|bill|total|cart|slip|basket|confirm(?:ed|ing)?)\b|\b(?:my|the|this|our|current|whole|full) orders?\b|\bdid i (?:order|pick|add|choose|select)\b/
const MENU_LIST = /\b(?:dish|food|menu) list\b|\blist of (?:all )?(?:the )?(?:dishes|items|food)\b/
// What makes it plain they mean their own order.
const THEIRS = /\b(?:my|orders?|ordered|picks?|picked|selected|chosen|added|confirm(?:ed|ing)?|cart|slip|basket|total|bill|did i)\b/

const plain = (text) => text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z ]+/g, ' ').trim().replace(/\bdid i add\b/, 'did i added')

// "Can I see the list?" could be their order or the dishes, so Akari asks.
export const isUnclearList = (text) => {
  const said = plain(text)
  return /\b(?:list|everything)\b/.test(said) && !THEIRS.test(said) && !MENU_LIST.test(said)
    && said.split(/\s+/).every((word) => word === 'everything' || REVIEW_WORDS.has(word))
}

export const WHICH_LIST = {
  text: 'Are you referring to your order list, or the dish list?',
  options: ['My order list', 'Dish list'],
}

export const isReviewRequest = (text) => {
  const said = plain(text)
  return NAMED.test(said) && !MENU_LIST.test(said) && said.split(/\s+/).every((word) => REVIEW_WORDS.has(word))
}

// "No, reduce 4x" says how much but not which dish.
const LESS = /\b(?:reduce|remove|deduct|subtract|minus|decrease|lessen|drop|cancel|delete|take (?:off|out|away))\b/
const NO_DISH = new Set(('no nope wait sorry please pls can could you i want to reduce remove deduct subtract minus decrease lessen drop cancel delete take off out away it that this them those by of the some just only again one two three four five six seven eight nine ten x xs pc pcs piece pieces serving servings portion portions order orders dish dishes item items more less fewer now then also').split(' '))
const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }

// Returns how much was asked for, or null when the message is something else.
export const lessOfWhat = (text) => {
  const said = plain(text)
  if (!LESS.test(said) || /\b(?:my|the) order\b/.test(said) || !said.split(/\s+/).every((word) => NO_DISH.has(word))) return null
  const figure = text.match(/\d+/)?.[0] ?? said.split(/\s+/).find((word) => word in NUMBERS)
  return { qty: Number(NUMBERS[figure] ?? figure ?? 1), to: /\bto\b\s*(?:\d|one|two|three|four|five|six|seven|eight|nine|ten)/i.test(text) }
}

// The question back, with the picks to choose from. Only they can come down.
export const askWhich = ({ qty, to }, rows) => {
  const open = rows.filter((row) => row.picked > 0).sort((a, b) => Number(b.picked >= qty) - Number(a.picked >= qty))
  if (!open.length) return { text: 'There is nothing left to reduce. Confirmed dishes cannot be taken off.', rows }
  return {
    text: `Which dish should I reduce ${to ? 'to' : 'by'} ${qty}? Here is your list.`,
    rows,
    options: open.slice(0, 8).map((row) => (to ? `Reduce ${row.name} to ${qty}` : `Reduce ${qty} ${row.name}`)),
  }
}

const dishes = (count) => `${count} ${count === 1 ? 'dish' : 'dishes'}`
const SHOWN = 3

// Which paid orders to read out: the ones still coming, else the last one.
// An unpaid order is an abandoned checkout, so it is left out.
export const ordersToShow = (orders) => {
  const paid = orders.filter((order) => order.payment)
  const coming = paid.filter((order) => !isCancelled(order.status) && stepOf(order.status) < 2)
  return { coming: coming.length, shown: coming.length ? coming.slice(0, SHOWN) : paid.slice(0, 1) }
}

// paid: ordersToShow(), or null when they cannot be read.
export const statusText = ({ picked, pickedTotal, onSlip, paid, signedIn }, money) => {
  const lines = []
  if (picked) lines.push(`${dishes(picked)} to confirm, ${money(pickedTotal)}. Not sent to the kitchen yet.`)
  if (onSlip) lines.push(`${dishes(onSlip)} on your slip, waiting for payment.`)

  if (!signedIn) lines.push('Sign in and I can read your paid orders.')
  else if (!paid) lines.push('I could not read your paid orders just now. They are under My Orders.')
  else if (paid.coming > paid.shown.length) lines.push(`You have ${paid.coming} paid orders in progress. Here are the newest ${paid.shown.length}; the rest are under My Orders.`)
  else if (paid.coming) lines.push(`You have ${paid.coming} paid ${paid.coming === 1 ? 'order' : 'orders'} in progress.`)
  else if (paid.shown.length) lines.push('No paid order is in progress. This was your last one.')
  else lines.push('You have no paid orders yet.')
  return lines.join('\n')
}
