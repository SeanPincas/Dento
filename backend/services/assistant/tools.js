// The only things Claude may use. Every tool answers from the live menu, so
// the model can describe the kitchen but never invent a dish, a price or a
// number. Nothing here changes an order or a cart: the two cart tools only put
// a confirm card on screen, and the customer's own tap makes the change.
//
// Results are kept small on purpose: every field travels back as tokens.

import { noteFor, watchNote } from "../../config/nutrientNotes.js"
import { MAX_PROPOSED, proposalFor } from "./tree.js"

const lower = (t) => String(t ?? "").toLowerCase()
const kcalOf = (d) => Number(d?.nutrition?.kcal)
const ratingOf = (d) => Number(d?.rating) || 0

const brief = (dish) => ({
    name: dish.name,
    category: dish.category,
    price: dish.price,
    rating: ratingOf(dish),
})

const full = (dish) => ({
    ...brief(dish),
    description: dish.description || undefined,
    ingredients: dish.ingredients?.length ? dish.ingredients : "not listed",
    allergens: dish.allergens?.length ? dish.allergens : "not listed",
    diet: dish.diet?.length ? dish.diet : undefined,
    nutrients: dish.nutrients?.length ? dish.nutrients : undefined,
    watch: dish.watch?.length ? dish.watch : undefined,
    preparation: dish.preparation || undefined,
    serving: dish.servingNote || undefined,
})

const findByName = (dishes, name) => {
    const q = lower(name).trim()
    return dishes.find((d) => lower(d.name) === q)
        ?? dishes.find((d) => lower(d.name).includes(q) || q.includes(lower(d.name)))
}

const withoutAllergen = (list, allergen) => (allergen
    ? list.filter((d) => !(d.allergens ?? []).some((a) => lower(a) === lower(allergen)))
    : list)

const withoutFlag = (list, flag) => (flag
    ? list.filter((d) => !(d.watch ?? []).some((w) => lower(w).includes(lower(flag))))
    : list)

const cartTool = (name, verb) => ({
    name,
    description: `${verb} the customer's order list in the chat. Nothing is ordered until they tap Confirm order. Only use it when they ask for it.`,
    input_schema: {
        type: "object",
        properties: {
            items: {
                type: "array",
                items: {
                    type: "object",
                    properties: { name: { type: "string", description: "The exact dish name" }, quantity: { type: "integer" } },
                    required: ["name"],
                },
            },
        },
        required: ["items"],
    },
})

export const TOOLS = [
    {
        name: "get_my_orders",
        description: "The signed-in customer's own recent orders: date, status, dishes and total.",
        input_schema: { type: "object", properties: {} },
    },
    cartTool("add_to_cart", "add dishes to their slip"),
    cartTool("remove_from_cart", "remove dishes from their slip"),
    {
        name: "search_menu",
        description: "Search the live menu. Use this before naming any dish. Returns name, category, price and rating only.",
        input_schema: {
            type: "object",
            properties: {
                query: { type: "string", description: "Words to match in the dish name or description" },
                category: { type: "string", description: "Limit to one menu category, e.g. Rolls" },
                max_price: { type: "number", description: "Only dishes at or below this price in pesos" },
                exclude_allergen: { type: "string", description: "Leave out dishes that list this allergen" },
                exclude_watch: { type: "string", description: "Leave out dishes carrying this flag, e.g. deep-fried, raw fish, caffeine, high sodium" },
            },
        },
    },
    {
        name: "get_food",
        description: "Everything the kitchen has listed for one dish: price, rating, ingredients, allergens, nutrients, watch flags, diet, preparation, serving. Fields the kitchen left blank come back as \"not listed\".",
        input_schema: {
            type: "object",
            properties: { name: { type: "string", description: "The dish name" } },
            required: ["name"],
        },
    },
    {
        name: "get_nutrition",
        description: "The nutrition the kitchen entered for one dish (calories, iron and so on). Never estimate these numbers yourself — if this returns nothing, say they are not listed.",
        input_schema: {
            type: "object",
            properties: { name: { type: "string", description: "The dish name" } },
            required: ["name"],
        },
    },
    {
        name: "recommend",
        description: "Ask the kitchen for a short list: the lightest, the most filling, the best rated, the best selling or what is trending this week.",
        input_schema: {
            type: "object",
            properties: {
                kind: {
                    type: "string",
                    enum: ["light", "filling", "best_rated", "most_ordered", "trending"],
                    description: "Which sense of a good pick",
                },
                category: { type: "string", description: "Limit to one menu category" },
                exclude_allergen: { type: "string", description: "Leave out dishes that list this allergen" },
            },
            required: ["kind"],
        },
    },
]

// Runs one tool call. Returns what Claude sees, plus the dish it was mostly
// about, so the widget can show that card under the answer.
export const runTool = (name, input = {}, { dishes = [], counts = null, trending = null, orders = null } = {}) => {
    const scope = input.category
        ? dishes.filter((d) => lower(d.category) === lower(input.category))
        : dishes

    if (name === "add_to_cart" || name === "remove_from_cart") {
        const wanted = Array.isArray(input.items) ? input.items.slice(0, 5) : []
        const exact = (n) => dishes.find((d) => lower(d.name) === lower(n).trim())
        const missing = wanted.filter((i) => !exact(i?.name)).map((i) => i?.name)
        if (!wanted.length || missing.length) {
            return { result: { error: `Not on the menu by that exact name: ${missing.join(", ") || "nothing given"}. Search first.` }, dish: null }
        }
        const items = new Map()
        for (const i of wanted) {
            const dish = exact(i.name)
            const qty = Math.min(MAX_PROPOSED, Math.max(1, Math.round(Number(i.quantity) || 1)))
            items.set(dish, Math.min(MAX_PROPOSED, (items.get(dish) ?? 0) + qty))
        }
        const { proposal } = proposalFor(name === "add_to_cart" ? "add" : "remove", [...items].map(([dish, qty]) => ({ dish, qty })))
        return {
            result: { shown: "The order list is updated on screen. Nothing is ordered until they tap Confirm order." },
            dish: null,
            proposal,
        }
    }

    if (name === "get_my_orders") {
        return { result: orders ? { orders: orders.slice(0, 5) } : { note: "They are not signed in. Ask them to sign in to see orders." }, dish: null }
    }

    if (name === "search_menu") {
        const q = lower(input.query ?? "")
        let list = withoutFlag(withoutAllergen(scope, input.exclude_allergen), input.exclude_watch)
        if (q) list = list.filter((d) => lower(d.name).includes(q) || lower(d.description ?? "").includes(q) || lower(d.category).includes(q))
        if (Number.isFinite(Number(input.max_price))) list = list.filter((d) => Number(d.price) <= Number(input.max_price))
        const found = list.slice(0, 6).map(brief)
        return {
            result: found.length ? { found } : { found: [], note: "Nothing on the menu matches that." },
            dish: list[0] ?? null,
        }
    }

    if (name === "get_food") {
        const dish = findByName(dishes, input.name)
        if (!dish) return { result: { error: `${input.name} is not on the menu.` }, dish: null }
        return { result: full(dish), dish }
    }

    if (name === "get_nutrition") {
        const dish = findByName(dishes, input.name)
        if (!dish) return { result: { error: `${input.name} is not on the menu.` }, dish: null }
        const nutrition = dish.nutrition && Object.keys(dish.nutrition).length ? dish.nutrition : null
        const nutrients = (dish.nutrients ?? []).map((n) => ({
            nutrient: n,
            from: dish.nutrientSources?.[n] ?? undefined,
            note: noteFor(n) ?? undefined,
        }))
        const watch = (dish.watch ?? []).map((w) => ({ flag: w, note: watchNote(w) ?? undefined }))
        if (!nutrition && !nutrients.length) {
            return { result: { name: dish.name, nutrition: "not listed", note: "Say the numbers are not listed. Do not estimate them." }, dish }
        }
        return {
            result: {
                name: dish.name,
                nutrition: nutrition ?? "not listed",
                // Said out loud by the assistant: these are typical portions,
                // not this kitchen's recipes weighed out.
                source: dish.nutritionSource || "entered by the kitchen",
                nutrients: nutrients.length ? nutrients : undefined,
                watch: watch.length ? watch : undefined,
            },
            dish,
        }
    }

    if (name === "recommend") {
        const list = withoutAllergen(scope, input.exclude_allergen)
        if (!list.length) return { result: { picks: [], note: "Nothing matches that." }, dish: null }

        let picks = []
        if (input.kind === "light") {
            picks = list.filter((d) => Number.isFinite(kcalOf(d))).sort((a, b) => kcalOf(a) - kcalOf(b))
        } else if (input.kind === "filling") {
            picks = [...list].sort((a, b) => (kcalOf(b) || Number(b.price) || 0) - (kcalOf(a) || Number(a.price) || 0))
        } else if (input.kind === "best_rated") {
            picks = [...list].sort((a, b) => ratingOf(b) - ratingOf(a))
        } else {
            const table = input.kind === "trending" ? trending : counts
            if (!table) return { result: { picks: [], note: "Order counts are not available. Go by rating instead." }, dish: null }
            const rows = list
                .map((d) => ({ d, n: table.get(d.name) ?? 0 }))
                .filter((r) => r.n > 0)
                .sort((a, b) => b.n - a.n)
            if (!rows.length) {
                return {
                    result: { picks: [], note: input.kind === "trending" ? "Nothing has been ordered this week." : "No orders have gone through yet." },
                    dish: null,
                }
            }
            return {
                result: { picks: rows.slice(0, 3).map((r) => ({ ...brief(r.d), times_ordered: r.n })) },
                dish: rows[0].d,
            }
        }

        if (!picks.length) picks = [...list].sort((a, b) => ratingOf(b) - ratingOf(a))
        const top = picks.slice(0, 3)
        return {
            result: {
                picks: top.map((d) => (Number.isFinite(kcalOf(d)) ? { ...brief(d), kcal: kcalOf(d) } : brief(d))),
            },
            dish: top[0],
        }
    }

    return { result: { error: `No tool named ${name}.` }, dish: null }
}
