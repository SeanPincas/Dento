// The kitchen helper's conversation network.
//
// Every answer is free: it reads the live menu and the live order counts, and
// never calls Claude. The options are a network rather than a straight tree —
// browsing, choosing and dish facts all link to each other, and a choice that
// depends on context spells that context out in its own label ("Lightest in
// Rolls"), so no state has to be kept between messages.
//
// MIRROR: this file exists twice, identically —
//   backend/services/assistant/tree.js
//   frontend/src/components/Assistant/tree.js
// The browser copy is the fallback used when the server assistant is off.
// Change one, change the other.

const BROWSE = 'Browse the menu'
const CHOOSE = 'Help me choose'
const FACTS = 'About a dish'
const POPULAR = "What's popular"
const MINE = 'My order'

export const ROOT = {
    text: 'Good evening. What are you after tonight?',
    options: [BROWSE, CHOOSE, FACTS, POPULAR, MINE],
}

export const CARE_LINE = 'I can only tell you what is in the dishes, so check with your doctor or dietitian about what suits you.'
const HEALTH = /diabet|anemi|anaemi|pregnan|blood sugar|cholesterol|heart|allerg|gluten|lactose|intoleran/

const lower = (t) => String(t ?? '').toLowerCase()
const clean = (t) => lower(t).trim().replace(/[?!.]+$/, '')
const kcalOf = (d) => Number(d?.nutrition?.kcal)
const ironOf = (d) => Number(d?.nutrition?.iron)
const ratingOf = (d) => Number(d?.rating) || 0
const defaultMoney = (n) => `₱${Number(n) || 0}`

// Seeded calories are typical portions, not this kitchen's recipes weighed
// out, so they are always spoken as "around 110 kcal" — never a bare number
// that sounds measured.
const estimated = (dish) => /typical|approx|estimate|not measured/i.test(String(dish?.nutritionSource ?? ''))
const kcalText = (dish) => {
    const kcal = kcalOf(dish)
    if (!Number.isFinite(kcal)) return ''
    return `${estimated(dish) ? 'around ' : ''}${kcal} kcal`
}

// "iron, from the hijiki and the soybeans" — the derived card records which
// ingredient brought what, so an answer can show its working.
const nutrientWithSource = (dish, nutrient) => {
    const from = dish?.nutrientSources?.[nutrient] ?? []
    return from.length ? `${nutrient}, from the ${from.slice(0, 2).join(' and the ')}` : nutrient
}

export const card = (dish) => dish && ({
    _id: String(dish._id),
    name: dish.name,
    price: dish.price,
    category: dish.category,
    image: dish.image,
    rating: dish.rating,
})

// ---- menu lookups -------------------------------------------------------

const categoriesOf = (dishes) => [...new Set(dishes.map((d) => d.category).filter(Boolean))]

// Other words people use for a category, when the menu has it.
const ALSO_CALLED = { sandwich: ['sando', 'sandos', 'sandwiches'], teas: ['drink', 'drinks'] }

const wordsFor = (category) => {
    const name = lower(category)
    const one = name.replace(/s$/, '')
    return [name, one, `${one}s`, ...(ALSO_CALLED[name] ?? [])]
}

const findCategory = (dishes, q) => categoriesOf(dishes)
    .sort((a, b) => b.length - a.length)
    .find((c) => wordsFor(c).some((w) => new RegExp(`\\b${w}\\b`).test(q)))

// A full dish name wins. Failing that, one telling word of a name will do, but
// never a category word: "pasta" means all the pasta, not Wafu Pasta.
const findDish = (dishes, q) => {
    const full = [...dishes].sort((a, b) => b.name.length - a.name.length).find((d) => q.includes(lower(d.name)))
    if (full) return full
    const shared = new Set(categoriesOf(dishes).flatMap(wordsFor))
    return dishes.find((d) => lower(d.name).split(' ').some((w) => w.length > 3 && !shared.has(w) && q.includes(w)))
}

const LIST_LIMIT = 8 // dishes in a ranked list

const inCategory = (dishes, category) => (category ? dishes.filter((d) => lower(d.category) === lower(category)) : dishes)

const byRating = (list) => [...list].sort((a, b) => ratingOf(b) - ratingOf(a))
const withKcal = (list) => list.filter((d) => Number.isFinite(kcalOf(d)))
const lightestFirst = (list) => withKcal(list).sort((a, b) => kcalOf(a) - kcalOf(b))
const heaviestFirst = (list) => [...list].sort((a, b) => (kcalOf(b) || Number(b.price) || 0) - (kcalOf(a) || Number(a.price) || 0))

const allergensOf = (dishes) => [...new Set(dishes.flatMap((d) => d.allergens ?? []))]

// Sugar is judged from the ingredient list: the menu records no grams of it. A
// dish with nothing listed is never counted as free of it.
const SUGAR_ASKED = /diabet|blood sugar|sugar[ -]?free|(?:no|low|less|without|zero)(?: added)? sugar/
const SWEET_ASKED = /dess?ert|sweet|cake/
const SUGARY = /sugar|syrup|honey|mirin|red bean|condensed milk|whipped cream|custard|sweet|jam|chocolate|sakura denbu|tonkatsu sauce/
const noAddedSugar = (dish) => Boolean(dish.ingredients?.length)
    && !/dessert|cake/i.test(dish.category)
    && !dish.ingredients.some((name) => SUGARY.test(lower(name)))
    && !(dish.watch ?? []).includes('added sugar')

// Desserts are answered with drinks, the nearest thing to a sweet course that
// has no sugar listed.
const sugarAnswer = (dishes, category, q) => {
    const wantsSweet = SWEET_ASKED.test(q) || /dessert|cake/i.test(category ?? '')
    const pool = inCategory(dishes, wantsSweet ? 'Teas' : category)
    const list = byRating(pool.filter(noAddedSugar)).slice(0, LIST_LIMIT)
    const facts = wantsSweet
        ? 'Every dessert and cake we serve has added sugar, and the kitchen has not listed how much.'
        : 'The kitchen has not listed how much sugar is in each dish.'
    if (!list.length) return { text: withCare(`${facts} I cannot find one there without added sugar.`, q), options: [BROWSE, CHOOSE] }
    const lead = wantsSweet ? 'For something after your meal, these teas list no added sugar' : 'These list no added sugar'
    return {
        text: withCare(`${facts} ${lead}.`, q),
        dishes: list.map(card),
        options: [BROWSE, CHOOSE],
    }
}

// No allergen came up. That only means something when every ingredient is
// listed and known to the ingredient table.
const noAllergenText = (dish) => (dish.ingredients?.length && dish.unknownIngredients?.length === 0
    ? `I find no common allergens in ${dish.name}. It is listed with ${dish.ingredients.join(', ')}. If you react to any of these, please skip it.`
    : `The kitchen has not listed any allergens for ${dish.name}. That means none were entered, not that there are none.`)

// ---- wording ------------------------------------------------------------

const withCare = (text, q) => (HEALTH.test(q) ? `${text}${text.includes('\n') ? '\n' : ' '}${CARE_LINE}` : text)

// A heading with one bullet per item. The widget draws "- " lines as a list.
// Headings come in several wordings, picked at random, so she does not sound
// like a form. Every one ends in ":", which is what marks it as a heading.
const HEADINGS = {
    made: ['It is made with', 'Here is what goes into it', 'Our kitchen makes it with', 'Inside you will find', 'This one is put together with', 'What we use for it'],
    allergens: ['The allergens found in this dish are', 'Please note, it contains', 'For allergies, this dish has', 'Watch out if you react to', 'Allergen-wise, you will find', 'It does contain'],
    brings: ['It gives you some', 'Goodness wise, you get', 'On the nutrition side, there is', 'You will also be getting', 'It is a source of', 'Along with the flavour comes'],
    watch: ['Here is what is worth knowing', 'Just a heads up', 'Something to keep in mind', 'Do note these before ordering', 'Go easy if you are minding', 'A few things to mind'],
}
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const bullets = (title, items) => `${title}:\n${items.map((item) => `- ${item}`).join('\n')}`
const dishLines = (list, money) => list.map((d) => `${d.name} (${money(d.price)})`)

// Only what the kitchen listed. A blank field is said out loud, never guessed.
export const describe = (dish) => {
    const parts = []
    if (dish.ingredients?.length) parts.push(bullets(pick(HEADINGS.made), dish.ingredients))
    if (dish.allergens?.length) parts.push(bullets(pick(HEADINGS.allergens), dish.allergens))
    if (dish.diet?.length) parts.push(bullets('The kitchen lists it as', dish.diet))
    if (dish.nutrients?.length) parts.push(bullets(pick(HEADINGS.brings), dish.nutrients.slice(0, 4)))
    if (dish.watch?.length) parts.push(bullets(pick(HEADINGS.watch), dish.watch.slice(0, 3)))
    if (dish.preparation) parts.push(`It is ${dish.preparation}.`)
    if (dish.servingNote) parts.push(`Served as ${dish.servingNote.replace(/^./, (c) => c.toLowerCase())}.`)
    if (kcalText(dish)) parts.push(`${kcalText(dish).replace(/^a/, 'A')} a serving.`)
    return parts.length ? parts.join('\n') : 'The kitchen has not listed what goes into it yet.'
}

// ---- moods the menu can be sorted by ------------------------------------
// Read from what the kitchen listed: ingredients and how it is prepared.
const has = (dish, pattern) => (dish.ingredients ?? []).some((name) => pattern.test(lower(name)))
const prepared = (dish, ...ways) => ways.includes(lower(dish.preparation ?? ''))
// Served cold or at room temperature, though the preparation field may not say
// so: every salad, roll and sushi, and the dishes named here.
const COLD_NAMES = /kombucha|iced|^soba$|cheesecake|shortcake|tuna sando|tamago sando|ham and cheese sando/i
const isCold = (d) => prepared(d, 'chilled', 'raw', 'pickled')
    || /salad|rolls|sushi/i.test(d.category) || COLD_NAMES.test(d.name)

const MOODS = {
    sweet: {
        words: /sweet/,
        lead: 'Here is something sweet',
        fits: (d) => /dessert|sweet|cake/i.test(d.category)
            || (has(d, /sugar|syrup|red bean|whipped cream|condensed milk/) && !has(d, /soy sauce|rice vinegar|sushi rice/)),
    },
    saucy: {
        words: /sauc[ey]/,
        lead: 'These come with a good sauce, dressing or broth',
        fits: (d) => has(d, /broth|dashi|dressing|tonkatsu sauce|tartar sauce|mayonnaise/) || /pasta/i.test(d.category),
    },
    cold: {
        words: /cold|chilled|refreshing/,
        lead: 'These are served cold',
        fits: isCold,
    },
    hot: {
        words: /hot|warm/,
        lead: 'These will warm you up',
        fits: (d) => !isCold(d)
            && (prepared(d, 'boiled', 'simmered', 'grilled', 'stir-fried', 'deep-fried') || /ramen|udon|tanmen|tsukemen|pasta|tea\b/i.test(d.name)),
    },
}

// "something cold", "anything sweet in teas", or just "hot".
const moodOf = (q) => Object.values(MOODS).find(({ words }) => {
    const word = `(?:${words.source})`
    return new RegExp(`^(?:${word})(?: (?:one|dish|food|drink)s?)?(?: please)?[.!?]*$|\\b(?:something|anything)\\b.*\\b${word}\\b|\\b${word} (?:dishes|food|options|drinks)\\b`).test(q)
})

// Talk about the weather asks for the opposite: a hot day wants cold food.
const weather = (word) => new RegExp(
    `\\b(?:it'?s|it is|so|very|really|too|feeling|i(?:'m| am)|im) (?:(?:so|very|really|too|quite) )?${word}\\b`
    + `|\\b${word} (?:today|tonight|outside|weather|day|afternoon|evening|morning)\\b`)
const HOT_WEATHER = weather('(?:hot|warm|humid)')
const COLD_WEATHER = weather('(?:cold|chilly|freezing|rainy|raining)')
const weatherMood = (q) => {
    if (/\b(?:something|anything) (?:hot|warm|cold|chilled)\b/.test(q)) return null // they said what they want
    if (HOT_WEATHER.test(q)) return { fits: MOODS.cold.fits, lead: 'On a hot day, something cold helps' }
    if (COLD_WEATHER.test(q)) return { fits: MOODS.hot.fits, lead: 'On a day like this, something warm helps' }
    return null
}

// Options that lead back out of a dish, into the other two modes. Each label
// names the dish, so the next message carries its own context.
const afterDish = (dish, { skip = '', extra = [] } = {}) => {
    const rows = []
    if (skip !== 'in') rows.push(`What is in ${dish.name}`)
    if (skip !== 'allergens') rows.push(`Allergens in ${dish.name}`)
    rows.push(...extra)
    if (dish.category) rows.push(`More ${dish.category}`)
    return rows.slice(0, 4)
}

// ---- popularity ---------------------------------------------------------

// counts: a Map of dish name -> times ordered. Missing means the caller
// cannot see orders (the browser fallback), which is said rather than faked.
const topByCount = (dishes, counts, howMany = LIST_LIMIT) => {
    if (!counts || !counts.size) return []
    return [...dishes]
        .map((d) => ({ dish: d, n: counts.get(d.name) ?? 0 }))
        .filter((row) => row.n > 0)
        .sort((a, b) => b.n - a.n)
        .slice(0, howMany)
}

// A ranked list, each dish with its own Add button. `note` says why it is there.
const listAnswer = (lead, rows, options) => ({
    text: `${lead}. Tap Add on anything you like.`,
    dishes: rows.map(({ dish, note }) => ({ ...card(dish), note })),
    options,
})

const countedAnswer = (rows, { lead, empty }) => {
    if (!rows.length) return { text: empty, options: ['Best rated', BROWSE, CHOOSE] }
    return listAnswer(lead, rows.map(({ dish, n }) => ({ dish, note: `ordered ${n} ${n === 1 ? 'time' : 'times'}` })), ['Best rated', BROWSE, CHOOSE])
}

// ---- ordering -----------------------------------------------------------
// "add 2 ramen", "take the sushi off". The answer is only ever a proposal: a
// card the customer confirms. Nothing here touches a cart.

export const MAX_PROPOSED = 20

const COUNT_WORDS = { a: 1, an: 1, another: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }
const COUNT = `\\d+|${Object.keys(COUNT_WORDS).join('|')}`
const REQUEST = /^(?:(?:can|could) (?:you|i) (?:please )?|i(?:'d| would) like (?:to )?|i want (?:to )?|i(?:'ll| will) |let me |please |pls )/
// Every way of asking for less. "Whole" verbs with no number take all of that
// dish; the others take one.
const WHOLE_VERBS = 'remove|delete|drop|cancel|discard|erase|scrap|scratch|clear|take (?:off|out|away|back)'
const LESS_VERBS = 'reduce|deduct|subtract|minus|decrease|lessen|decrement'
const REMOVE = new RegExp(`^(?:${WHOLE_VERBS}|${LESS_VERBS})\\b|^take\\b.+\\b(?:off|out|away)\\b`)
const WHOLE = new RegExp(`^(?:${WHOLE_VERBS})\\b|^take\\b`)
const EVERYTHING = /\b(?:everything|all of (?:it|them|that)|(?:my|the) (?:whole |entire )?order|all)\b/
// Where one message asks for two things: "add a mochi and reduce 1 ramen".
const CLAUSE = new RegExp(`(?:\\s*[,;.]|\\s+(?:and|then|but))(?:\\s+(?:also|then|please))*\\s+(?=(?:add|${WHOLE_VERBS}|${LESS_VERBS})\\b)`)

// "4pcs of sashimi", "4 pieces" and "4 orders of" all just mean 4.
const UNITS = 'pcs?|pc\\.|pieces?|servings?|portions?|orders?|plates?|bowls?|cups?|sets?|units?|(?:dish|dishes|items?)(?= of)'
const countUnits = (text) => text.replace(new RegExp(`\\b(${COUNT})\\s*(?:x\\s*)?(?:${UNITS})(?![a-z])(?:\\s+of)?(?:\\s+the)?`, 'g'), '$1')

// "one less ramen" and "i don't want the mochi anymore" say the same as
// "reduce 1 ramen" and "remove mochi".
const reword = (text) => countUnits(text)
    .replace(new RegExp(`^(${COUNT}) (?:less|fewer)(?: of)?\\b`), 'reduce $1')
    .replace(new RegExp(`^(?:less|fewer) (${COUNT})\\b`), 'reduce $1')
    .replace(/^(?:i )?(?:do not|don't|dont) (?:want|need) /, 'remove ')
    .replace(/^no more /, 'remove ')
    .replace(/^-\s*(\d+)/, 'reduce $1')
const ADD = /^(?:add|order|get me|give me)\b/
const SOFT_ADD = /^(?:get|have|take|add|order)\b/
const NOT_ORDERING = /\b(?:list|know|what|which|about|see|ask|how|where|status|something|anything|allergen)\b/
const FILLER = new Set(['add', 'order', 'get', 'give', 'me', 'have', 'take', 'remove', 'delete', 'off', 'out', 'away', 'the', 'my', 'to', 'from', 'cart', 'slip', 'basket', 'please', 'pls', 'of', 'more', 'some', 'x', 'orders', 'plate', 'plates', 'bowl', 'bowls', 'cups', 'thanks',
    // small talk that can surround an order
    'reduce', 'deduct', 'subtract', 'minus', 'decrease', 'lessen', 'decrement', 'drop', 'cancel', 'discard', 'erase', 'scrap', 'scratch', 'clear', 'back', 'by', 'all', 'everything', 'whole', 'entire', 'anymore', 'list', 'dish', 'dishes', 'item', 'items', 'pcs', 'pc', 'piece', 'pieces',
    'additional', 'extra', 'also', 'too', 'again', 'kindly', 'thank', 'you', 'now', 'for', 'in', 'that', 'this', 'matter', 'case', 'i', 'mean', 'meant', 'specifically', 'particularly', 'is', 'it', 'one', 'only', 'just'])
// Returned when a message is an order the rules cannot read in full. Guessing
// at someone's order is worse than handing it to Claude.
const HAND_OVER = Symbol('hand over')
// "3", "3x" and "x3" all mean three.
const NUMBER = /^x?(\d+)x?$/
// "additionally add ...", "and also ...": words that come before the request.
const LEAD = /^(?:(?:additionally|also|and|then|plus|next|now|so|oh|um|okay|ok|hi|hey|actually|kindly|please)\b[, ]*)+/

// Letters changed, added or dropped to turn one word into another.
const typos = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i += 1) {
        const next = [i]
        for (let j = 1; j <= b.length; j += 1) {
            next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
        }
        row = next
    }
    return row[b.length]
}

// "tonkotso" is meant to be "tonkotsu". Only long words with one clear match on
// the menu are corrected, so nobody's order is changed on a hunch.
const fixSpelling = (text, dishes) => {
    const menu = new Set(dishes.flatMap((d) => lower(d.name).split(/[\s-]+/)))
    return text.replace(/[a-z]{5,}/g, (word) => {
        if (menu.has(word) || menu.has(singular(word)) || FILLER.has(word)) return word
        const close = [...menu].filter((m) => m.length >= 5 && typos(word, m) === 1)
        return close.length === 1 ? close[0] : word
    })
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const countOf = (text) => Math.min(MAX_PROPOSED, Math.max(1, COUNT_WORDS[text] ?? (Number(text) || 1)))
const singular = (word) => (word.length > 3 ? word.replace(/s$/, '') : word)

export const proposalFor = (action, items, money = defaultMoney) => {
    const list = items.map(({ dish, qty }) => `${qty}x ${dish.name}`).join(' and ')
    const total = items.reduce((sum, { dish, qty }) => sum + (Number(dish.price) || 0) * qty, 0)
    return {
        text: action === 'add'
            ? `Added ${list}, ${money(total)}.`
            : `Taking off ${list}.`,
        proposal: { action, items: items.map(({ dish, qty }) => ({ ...card(dish), qty })) },
    }
}

// Returns an answer when the message is an order, else null.
const orderAnswer = (message, { dishes, money }) => {
    let text = message.replace(/’/g, "'").replace(LEAD, '')

    // Adding and reducing in one breath are read one at a time.
    const clauses = text.split(CLAUSE)
    if (clauses.length > 1 && clauses.some((c) => /\badd\b/.test(c)) && clauses.some((c) => !/\badd\b/.test(c))) {
        const parts = clauses.map((c) => orderAnswer(c, { dishes, money }))
        if (parts.length === 2 && parts.every((p) => p?.proposal)) {
            return { text: parts.map((p) => p.text).join(' '), proposal: parts[0].proposal, also: parts[1].proposal }
        }
        return HAND_OVER
    }
    const asked = REQUEST.test(text)
    text = reword(text.replace(REQUEST, '').replace(REQUEST, '').replace(LEAD, ''))

    const removing = REMOVE.test(text)
    const adding = !removing && (ADD.test(text) || (asked && (SOFT_ADD.test(text) || new RegExp(`^(?:${COUNT})\\b`).test(text))))
    if (NOT_ORDERING.test(text) && !(removing && /\blist\b/.test(text))) return null

    // "reduce the ramen to 1" says what should be left, not what comes off.
    let target
    if (removing) {
        const to = text.match(new RegExp(`\\s+(?:down )?to (${COUNT})\\s*x?(?:\\s+please)?[.!]*$`))
        if (to) {
            target = COUNT_WORDS[to[1]] ?? Number(to[1])
            text = text.slice(0, to.index)
        }
    }
    if (!removing && !adding && !asked) {
        // "for dessert, add a mochi": an order, just not one these rules read.
        return /\b(?:add|remove)\b/.test(text) ? HAND_OVER : null
    }

    const found = new Map()
    const counted = new Set() // dishes whose quantity was actually said
    const put = (dish, qty, said) => {
        found.set(dish, Math.min(MAX_PROPOSED, (found.get(dish) ?? 0) + qty))
        if (said) counted.add(dish)
    }

    // Full names first, longest first, so "Ham and Cheese Sando" is one dish.
    let rest = ` ${fixSpelling(text, dishes)} `
    for (const dish of [...dishes].sort((a, b) => b.name.length - a.name.length)) {
        const name = new RegExp(`(?:\\b(${COUNT})\\s+(?:x\\s*)?(?:(?:orders?|plates?|bowls?|cups?) of )?(?:the )?)?\\b${escape(lower(dish.name))}(?:e?s)?\\b(?:\\s*x\\s*(\\d+)\\b|\\s+(\\d+)\\s*x\\b)?`)
        const hit = rest.match(name)
        if (!hit) continue
        const said = hit[1] ?? hit[2] ?? hit[3]
        put(dish, countOf(said), said)
        rest = rest.replace(name, ' , ')
    }
    // "i'd like ..." with no verb is only an order if it names a dish outright.
    if (!removing && !adding && !found.size) return null

    const verb = removing ? 'Remove' : 'Add'
    const unknown = []
    for (const part of rest.split(/\band\b|[,+&.;]/)) {
        const tokens = part.split(/\s+/).filter(Boolean)
        const count = tokens.find((t) => (t in COUNT_WORDS && t !== 'one') || NUMBER.test(t))
        const said = count && (count.match(NUMBER)?.[1] ?? count)
        const words = tokens.filter((t) => t !== count && !FILLER.has(t)).map(singular)
        if (!words.length) {
            // "salmon onigiri, 3x please": a stray number belongs to the dish.
            const last = [...found.keys()].pop()
            if (said && last && !counted.has(last)) {
                found.set(last, countOf(said))
                counted.add(last)
            }
            continue
        }

        const category = categoriesOf(dishes).find((c) => singular(lower(c)) === words.join(' '))
        // "more onigiri 3x, salmon onigiri": the category is only the lead-in
        // to the dish named beside it.
        const named = category && [...found.keys()].find((d) => d.category === category)
        if (named) {
            if (said && !counted.has(named)) {
                found.set(named, countOf(said))
                counted.add(named)
            }
            continue
        }
        const matches = category
            ? byRating(inCategory(dishes, category))
            : dishes.filter((d) => words.every((w) => lower(d.name).split(/[\s-]+/).map(singular).includes(w)))

        if (matches.length === 1) put(matches[0], countOf(said), said)
        else if (matches.length) {
            const n = countOf(said)
            return { text: 'Which one do you mean?', options: matches.slice(0, 4).map((d) => `${verb} ${n > 1 ? `${n} ` : ''}${d.name}`) }
        } else unknown.push(words.join(' '))
    }

    // One or two unknown words is a dish we do not have. More than that is a
    // sentence these rules did not follow.
    if (unknown.some((u) => u.split(' ').length > 2)) return HAND_OVER

    if (!found.size && removing && !unknown.length && EVERYTHING.test(text)) {
        return { text: 'Clearing your order.', proposal: { action: 'remove', all: true, items: [] } }
    }

    if (!found.size) {
        return {
            text: unknown.length
                ? `I cannot find “${unknown[0]}” on the menu.`
                : `Which dish should I ${verb.toLowerCase()}? Name it as it appears on the menu.`,
            options: [BROWSE, POPULAR],
        }
    }

    const answer = proposalFor(removing ? 'remove' : 'add', [...found].map(([dish, qty]) => ({ dish, qty })), money)
    if (removing) {
        const whole = WHOLE.test(text)
        // Menu ids from the database are objects; card() sends them as text.
        const dishOf = new Map([...found.keys()].map((dish) => [String(dish._id), dish]))
        answer.proposal.items = answer.proposal.items.map((item) => {
            if (target !== undefined) return { ...item, to: target }
            return whole && !counted.has(dishOf.get(item._id)) ? { ...item, whole: true } : item
        })
    }
    if (unknown.length) answer.text = `I cannot find “${unknown.join('”, “')}”. ${answer.text}`
    return answer
}

// ---- the network --------------------------------------------------------

// Returns { text, options?, dish? }, or null when nothing here fits and the
// caller should hand the question to Claude.
export const treeAnswer = (question, data = {}) => {
    const {
        dishes = [],
        cartCount = 0,
        counts = null,
        trending = null,
        money = defaultMoney,
    } = data

    const q = clean(question)
    if (!q) return ROOT
    if (!dishes.length) return { text: 'The menu is still loading — give me a moment.', options: ROOT.options }

    const order = orderAnswer(q, { dishes, money })
    if (order === HAND_OVER) return null
    if (order) return order

    if (/\bprivacy\b|\bterms\b|\bmy (data|information|info)\b|\b(store|save|collect|keep)\b.*\b(data|information|chats?|messages?)\b|\b(data|information)\b.*\b(store|save|collect|keep)\b/.test(q)) {
        return {
            text: `${bullets('In short', ['I do not save your chat messages', 'Some questions are sent to Anthropic, which runs the AI that writes my reply', 'Payment happens at checkout, so never type card details here'])}\nThe full Privacy Policy and Terms of Use are linked at the bottom of the site.`,
            options: [BROWSE, CHOOSE],
        }
    }

    const category = findCategory(dishes, q)
    // "what goes with the ramen" names a dish but asks for advice, so the
    // dish branches below must not swallow it. Claude takes these.
    const advice = /go(es)? (well )?with|pair|instead of|what else|something else|better than|worth it|should i|recommend .* (for|with)|hates?|dislikes?|picky/.test(q)
    const dish = advice ? null : findDish(dishes, q)
    const scope = inCategory(dishes, category)
    const here = category ? ` in ${category}` : ''

    // --- my order ---------------------------------------------------------
    if (q === lower(MINE)) {
        return { text: 'Which part of your order?', options: ['Where is my order', 'What is on my slip', 'Delivery fee', 'Opening hours'] }
    }

    if (/cart|slip|basket/.test(q)) {
        return {
            text: cartCount
                ? `Your slip has ${cartCount} ${cartCount === 1 ? 'dish' : 'dishes'} on it right now.`
                : 'Your order slip is empty so far.',
            options: [BROWSE, CHOOSE, POPULAR],
        }
    }

    if (/where.*(order|delivery)|track|how long|order status/.test(q)) {
        return {
            text: 'Your orders live under My Orders — the tracker moves from Preparing to On the way to Delivered as the kitchen updates it.',
            options: [BROWSE, 'Delivery fee'],
        }
    }

    if (/open|hour|close|when.*deliver/.test(q)) {
        return { text: 'The kitchen takes orders through the site at any time; delivery runs while the shop is open.', options: ['Delivery fee', POPULAR] }
    }

    if (/fee|delivery cost|how much.*deliver/.test(q)) {
        return { text: 'Delivery is a flat fee added at checkout, and the price on each dish is what you pay for it.', options: [BROWSE, CHOOSE] }
    }

    // --- sugar: diabetes, sugar-free --------------------------------------
    // Ahead of the moods, so "a sweet with no sugar" is not answered with cake.
    if (!dish && SUGAR_ASKED.test(q)) return sugarAnswer(dishes, category, q)

    // --- the weather ------------------------------------------------------
    const forecast = dish ? null : weatherMood(q)
    if (forecast) {
        const list = byRating(scope.filter(forecast.fits)).slice(0, LIST_LIMIT)
        if (list.length) {
            const all = forecast.fits === MOODS.cold.fits ? 'Something cold' : 'Something hot'
            return { text: `${forecast.lead}${here}. Tap Add on anything you like.`, dishes: list.map(card), options: [all, BROWSE] }
        }
    }

    // --- mood: sweet, saucy, cold, hot -----------------------------------
    // Ahead of "popular", which would otherwise read "hot" as trending.
    const mood = dish ? null : moodOf(q)
    if (mood) {
        const list = byRating(scope.filter(mood.fits)) // all of them: a cut list looks like dishes are missing
        if (!list.length) return { text: `I cannot find one like that${here}.`, options: [BROWSE, CHOOSE] }
        return {
            text: `${mood.lead}${here}. Tap Add on anything you like.`,
            dishes: list.map(card),
            options: [CHOOSE, BROWSE],
        }
    }

    // --- popular: ratings and order counts --------------------------------
    if (q === lower(POPULAR) || /^popular|what.*popular|anything popular/.test(q)) {
        return {
            text: 'Popular in which sense? I can go by what people rate, or by what the kitchen actually sends out.',
            options: ['Best rated', 'Most ordered', 'Trending this week'],
        }
    }

    if (/best rated|highest rated|top rated|best rating|famous|signature/.test(q)) {
        const top = byRating(scope).slice(0, LIST_LIMIT)
        if (!top.length) return { text: `Nothing is listed${here} yet.`, options: [BROWSE, CHOOSE] }
        return listAnswer(
            `Our best rated${here}`,
            top.map((d) => ({ dish: d, note: `★ ${ratingOf(d)}/5` })),
            [...(counts ? ['Most ordered'] : []), BROWSE, CHOOSE],
        )
    }

    // "hot" on its own is food or weather, so only "what's hot" means trending.
    if (/trending|this week|right now|tonight.*popular|what(?:'?s| is) hot|hot (?:right )?now/.test(q) && /trend|week|now|hot/.test(q)) {
        const rows = topByCount(scope, trending)
        if (rows.length) {
            return countedAnswer(rows, {
                lead: `Moving fastest this week${here}`,
                empty: '',
            })
        }
        if (!trending) {
            return {
                text: 'I cannot see the order counts from here, so I can only go by ratings.',
                options: ['Best rated', BROWSE, CHOOSE],
            }
        }
        // Counts exist but nothing sold this week: fall through to all-time.
        const allRows = topByCount(scope, counts)
        if (allRows.length) {
            return countedAnswer(allRows, {
                lead: `Nothing has moved this week yet${here}, so here are the all-time favourites`,
                empty: '',
            })
        }
        return { text: 'No orders have gone through yet, so I can only go by ratings.', options: ['Best rated', BROWSE] }
    }

    if (/most ordered|best ?sell|frequent|most popular|order(ed)? the most|everyone order/.test(q)) {
        if (!counts) {
            return {
                text: 'I cannot see the order counts from here, so I can only go by ratings.',
                options: ['Best rated', BROWSE, CHOOSE],
            }
        }
        return countedAnswer(topByCount(scope, counts), {
            lead: `Our best sellers${here}`,
            empty: 'No orders have gone through yet, so there is no best seller to name.',
        })
    }

    // --- dish facts -------------------------------------------------------
    if (q === lower(FACTS)) {
        const picks = byRating(scope).slice(0, 3)
        return {
            text: `Name any dish and I will read you its card${here}. These are a good place to start.`,
            options: [...picks.map((d) => d.name), BROWSE].slice(0, 4),
        }
    }

    if (dish && /allergen|allergic|contain|gluten|dairy|nuts|shellfish/.test(q)) {
        const text = dish.allergens?.length
            ? dish.allergens.length > 2 ? bullets(`The allergens found in ${dish.name} are`, dish.allergens) : `${dish.name} contains ${dish.allergens.join(' and ')}.`
            : noAllergenText(dish)
        return { text: withCare(text, q), dish: card(dish), options: afterDish(dish, { skip: 'allergens' }) }
    }

    if (dish && /calorie|kcal|iron|nutri|protein|sugar|light|heavy|vitamin|mineral/.test(q)) {
        const parts = []
        if (kcalText(dish)) parts.push(`${dish.name} is ${kcalText(dish)} a serving.`)
        if (dish.nutrients?.length) {
            // Lead with whatever they asked about, if the dish has it.
            // Match on any word of the nutrient, so "iron" finds "non-heme iron".
            const asked = dish.nutrients.find((n) => lower(n).split(' ').some((w) => w.length > 2 && q.includes(w)))
            const show = asked ? [asked, ...dish.nutrients.filter((n) => n !== asked)] : dish.nutrients
            parts.push(bullets(parts.length ? 'It also gives you' : `${dish.name} gives you`, [nutrientWithSource(dish, show[0]), ...show.slice(1, 3)]))
        }
        if (!parts.length) {
            return { text: withCare(`The kitchen has not listed the numbers for ${dish.name} yet.`, q), dish: card(dish), options: afterDish(dish) }
        }
        if (dish.watch?.length) parts.push(bullets(pick(HEADINGS.watch), dish.watch.slice(0, 2)))
        return { text: withCare(parts.join('\n'), q), dish: card(dish), options: afterDish(dish) }
    }

    if (dish && /what(?: is|'s)? in|ingredient|made|safe|healthy/.test(q)) {
        return { text: withCare(describe(dish), q), dish: card(dish), options: afterDish(dish, { skip: 'in' }) }
    }

    if (dish) {
        return {
            text: `${dish.name} is ${money(dish.price)}, from our ${dish.category}.\n${describe(dish)}`,
            dish: card(dish),
            options: afterDish(dish, { skip: 'in' }),
        }
    }

    // --- browse by category ----------------------------------------------
    if (q === lower(BROWSE) || (!category && /menu|categor|browse|what do you (have|serve)|show me|(dish|food) list|list of (all )?(the )?(dishes|food|items)/.test(q))) {
        const cats = categoriesOf(dishes)
        if (!cats.length) return { text: 'There is nothing on the menu at the moment.', options: [MINE] }
        return {
            text: 'Here is what the kitchen runs. Which part are you after?',
            options: cats.slice(0, 6),
        }
    }

    // --- mood: light, filling, allergen-free ------------------------------
    if (q === lower(CHOOSE)) {
        return {
            text: `What are you in the mood for${here}?`,
            options: ['Something light', 'Something filling', 'Something sweet', 'Something saucy', 'Something cold', 'Something hot', 'Avoid an allergen'],
        }
    }

    if (/avoid an allergen|without|allergen free|allergy/.test(q) && !dish) {
        const list = allergensOf(scope)
        if (!list.length) return { text: 'No allergens are listed on the menu yet, so I have nothing to filter by.', options: [BROWSE, CHOOSE] }
        return {
            text: 'Which should I keep off the slip?',
            options: list.slice(0, 4).map((a) => `No ${a}`),
        }
    }

    const noMatch = q.match(/^no ([a-z ]+)$/)
    if (noMatch) {
        const avoid = noMatch[1].trim()
        const safe = scope.filter((d) => !(d.allergens ?? []).some((a) => lower(a) === avoid))
        if (!safe.length) return { text: `Everything${here} lists ${avoid}, I am afraid.`, options: [BROWSE, 'Best rated'] }
        const pick = byRating(safe)[0]
        return {
            text: withCare(bullets(`These are listed without ${avoid}`, dishLines(byRating(safe).slice(0, 3), money)), 'allergy'),
            dish: card(pick),
            options: afterDish(pick),
        }
    }

    if (/light|low cal|diabet|no sugar|anemi|anaemi|iron|small/.test(q)) {
        const light = lightestFirst(scope)
        const pick = light[0] ?? byRating(scope)[0]
        if (!pick) return { text: `Nothing is listed${here} yet.`, options: [BROWSE] }
        // Only dishes genuinely near the lightest, so a 520 kcal sandwich
        // never reads as "close behind" a 20 kcal salad.
        const near = Number.isFinite(kcalOf(pick)) ? kcalOf(pick) * 2.5 : Infinity
        const rest = light.slice(1).filter((d) => kcalOf(d) <= near).slice(0, 2)
        const kcal = kcalText(pick) ? ` at ${kcalText(pick)}` : ''
        const tail = rest.length ? `\n${bullets('These are close behind', dishLines(rest, money))}` : ''
        return {
            text: withCare(`${pick.name} is the lightest I can see${here}${kcal}.${tail}`, q),
            dish: card(pick),
            options: afterDish(pick, { extra: ['Something filling'] }),
        }
    }

    if (/filling|hungry|big|full|heavy|share/.test(q)) {
        const pick = heaviestFirst(scope)[0]
        if (!pick) return { text: `Nothing is listed${here} yet.`, options: [BROWSE] }
        const kcal = kcalText(pick) ? ` at ${kcalText(pick)}` : ''
        return {
            text: `${pick.name} is the most filling${here}${kcal}, ${money(pick.price)}.`,
            dish: card(pick),
            options: afterDish(pick, { extra: ['Something light'] }),
        }
    }

    // --- a category on its own: show what is in it ------------------------
    if (category) {
        const list = byRating(scope)
        return {
            text: `Here is what we have in ${category}. Tap Add on anything you like and it goes straight into your order list.`,
            dishes: list.map(card),
            options: [`Lightest in ${category}`, `Best rated in ${category}`, `What is in ${list[0].name}`, 'Another category'],
        }
    }

    return null // nothing here fits: over to Claude, or to a nudge
}

// What to offer after an answer that came from Claude rather than the tree.
export const followUps = (dish) => (dish?.name ? afterDish(dish) : ROOT.options)

export const OPENING = ROOT
