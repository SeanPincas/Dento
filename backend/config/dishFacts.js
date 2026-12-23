// What a dish can say about itself. The admin picks from these lists, the
// assistant reads them, and nothing is ever guessed from the description.
// Keep in step with frontend/src/admin/utils/dishFacts.js.

export const ALLERGENS = ["fish", "shellfish", "egg", "soy", "wheat", "sesame", "peanut", "tree nut", "dairy"]

export const DIETS = ["vegetarian", "vegan", "pescatarian", "halal-friendly", "contains pork", "contains alcohol", "contains raw fish"]

export const PREPARATIONS = ["raw", "grilled", "deep-fried", "pan-fried", "steamed", "simmered", "baked", "chilled", "no-cook"]

// Per serving. Every one is optional: empty means the kitchen has not listed
// it, which the assistant must say rather than estimate.
export const NUTRIENTS = ["kcal", "protein", "carbs", "sugar", "fat", "sodium", "fibre", "iron"]

const clean = (value) => String(value ?? "").trim().toLowerCase()

// A list arrives as JSON (["egg","soy"]) or as "egg, soy". Unknown entries are
// dropped rather than stored, so the data stays answerable.
export const parseList = (value, allowed) => {
    if (value === undefined || value === null || value === "") return []
    let items = value
    if (typeof value === "string") {
        const text = value.trim()
        if (text.startsWith("[")) {
            try { items = JSON.parse(text) } catch { items = text.split(",") }
        } else {
            items = text.split(",")
        }
    }
    if (!Array.isArray(items)) return []
    const seen = new Set()
    return items
        .map(clean)
        .filter((item) => item && (!allowed || allowed.includes(item)) && !seen.has(item) && seen.add(item))
        .slice(0, 40)
}

// Free text list (ingredients): same shape, no allowed list, keeps the case.
export const parseFreeList = (value) => {
    if (value === undefined || value === null || value === "") return []
    let items = value
    if (typeof value === "string") {
        const text = value.trim()
        if (text.startsWith("[")) {
            try { items = JSON.parse(text) } catch { items = text.split(",") }
        } else {
            items = text.split(",")
        }
    }
    if (!Array.isArray(items)) return []
    const seen = new Set()
    return items
        .map((item) => String(item ?? "").trim().slice(0, 60))
        .filter((item) => item && !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase()))
        .slice(0, 40)
}

// Only the numbers that were actually filled in; blanks stay absent.
export const parseNutrition = (value) => {
    let source = value
    if (typeof value === "string") {
        if (!value.trim()) return {}
        try { source = JSON.parse(value) } catch { return {} }
    }
    if (!source || typeof source !== "object") return {}
    const out = {}
    NUTRIENTS.forEach((key) => {
        const number = Number(source[key])
        if (source[key] !== "" && source[key] !== null && source[key] !== undefined && Number.isFinite(number) && number >= 0) {
            out[key] = number
        }
    })
    return out
}

export const parsePreparation = (value) => {
    const text = clean(value)
    return PREPARATIONS.includes(text) ? text : ""
}

export const parseHeat = (value) => {
    const number = Number(value)
    return Number.isFinite(number) ? Math.min(3, Math.max(0, Math.round(number))) : 0
}
