// Dishes added by an order confirmed in the chat. Pure functions: the
// controller reads and saves the cart, this decides what the new one is. There
// is no way to take away here: a confirmed dish is never reduced by the chat.
import { MAX_PROPOSED } from "./tree.js"

export const MAX_CART_QUANTITY = 99
const MAX_LINES = 30

// Returns clean [{ foodId, qty }] lines, or null when the request is not one.
export const cleanLines = (items) => {
    if (!Array.isArray(items) || !items.length || items.length > MAX_LINES) return null
    const lines = items.map((item) => ({ foodId: String(item?.foodId ?? ""), qty: Number(item?.qty) }))
    const ok = lines.every(({ foodId, qty }) => /^[a-f0-9]{24}$/i.test(foodId) && Number.isInteger(qty) && qty >= 1 && qty <= MAX_PROPOSED)
    return ok && new Set(lines.map((l) => l.foodId)).size === lines.length ? lines : null
}

export const addLines = (cartData, lines) => {
    const next = { ...cartData }
    for (const { foodId, qty } of lines) next[foodId] = Math.min(MAX_CART_QUANTITY, (Number(next[foodId]) || 0) + qty)
    return next
}
