// Free answers: no AI call, no tokens. The conversation network itself lives
// in ./tree.js, mirrored in the frontend so the widget still works when this
// server is off. This file is the server's way in: it hands the tree the live
// menu, cart and order counts, and leaves anything the tree cannot answer to
// Claude (context/ai-assistant-plan.md).
import { CARE_LINE, ROOT, card, describe, treeAnswer } from "./tree.js"

const peso = (n) => `₱${Number(n) || 0}`

export { CARE_LINE, card, describe }
export const OPENING = ROOT

// Returns an answer, or null when only Claude can help.
export const ruleAnswer = (question, { dishes = [], cartCount = 0, counts = null, trending = null } = {}) =>
    treeAnswer(question, { dishes, cartCount, counts, trending, money: peso })
