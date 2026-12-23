// Turns a dish's ingredient list into everything else the kitchen card shows.
//
// Nothing here is stored: it runs on every read, so correcting one row in
// config/ingredients.js corrects every dish at once, with no migration and no
// stale copies in Mongo.
import { INGREDIENTS, PREPARATION_WATCH, ingredientInfo } from "../config/ingredients.js"

const clean = (list) => [...new Set((list ?? []).map((x) => String(x).trim()).filter(Boolean))]

// Diet is subtractive: one slice of pork and the whole dish stops being
// vegetarian, so these start true and are knocked down ingredient by
// ingredient. An ingredient the table does not know makes the claim
// unprovable, so the tag is dropped rather than guessed.
const dietOf = (rows, unknown) => {
    if (unknown.length) return []
    const tags = []
    if (rows.every((r) => r.vegan)) tags.push("vegan")
    if (rows.every((r) => r.vegetarian)) tags.push("vegetarian")
    if (rows.every((r) => !r.gluten)) tags.push("gluten-free")
    return tags
}

export const deriveFacts = (dish = {}) => {
    const names = clean(dish.ingredients)
    const unknown = names.filter((n) => !ingredientInfo(n))
    const rows = names.map(ingredientInfo).filter(Boolean)

    const allergens = clean(rows.flatMap((r) => r.allergens))
    const nutrients = clean([...rows.flatMap((r) => r.nutrients), ...(dish.extraNutrients ?? [])])
    const watch = clean([
        ...rows.filter((r) => !r.seasoning).flatMap((r) => r.watch),
        ...(PREPARATION_WATCH[String(dish.preparation ?? "").toLowerCase()] ?? []),
        ...(dish.extraWatch ?? []),
    ])

    return {
        allergens: clean([...allergens, ...(dish.allergens ?? [])]),
        nutrients,
        watch,
        diet: dietOf(rows, unknown),
        // Which ingredient brought what, so the assistant can show its working
        // ("iron, from the hijiki and the soybeans") instead of a bare list.
        sources: nutrients.reduce((map, nutrient) => {
            map[nutrient] = names.filter((n) => ingredientInfo(n)?.nutrients.includes(nutrient))
            return map
        }, {}),
        unknownIngredients: unknown,
    }
}

// A dish document with its derived card attached, ready to send to the
// browser or hand to the assistant.
export const withFacts = (dish) => {
    const plain = typeof dish?.toObject === "function" ? dish.toObject() : { ...dish }
    const facts = deriveFacts(plain)
    return {
        ...plain,
        allergens: facts.allergens,
        nutrients: facts.nutrients,
        watch: facts.watch,
        diet: facts.diet.length ? facts.diet : plain.diet ?? [],
        nutrientSources: facts.sources,
        unknownIngredients: facts.unknownIngredients,
    }
}

export const knownIngredients = () => Object.keys(INGREDIENTS)
