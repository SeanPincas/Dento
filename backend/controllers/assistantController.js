import foodModel from "../models/foodModel.js"
import orderModel from "../models/orderModel.js"
import { isOrderQuestion, orderReply, summarise } from "../services/assistant/orders.js"
import { withFacts } from "../utils/deriveFacts.js"
import userModel from "../models/userModel.js"
import { ASSISTANT_ENABLED, ASSISTANT_ENGINE, LIMITS, NO_LIMITS } from "../config/assistant.js"
import { budgetFor, checkAllowance, recordAnswer, whoOf } from "../services/assistant/budget.js"
import { OPENING, ruleAnswer } from "../services/assistant/rules.js"
import { followUps } from "../services/assistant/tree.js"
import { claudeAnswer } from "../services/assistant/engine.js"
import { addLines, cleanLines } from "../services/assistant/cartChange.js"
import { popularity } from "../services/assistant/popular.js"
import { claudeProblem, claudeReady } from "../services/assistant/claudeClient.js"

// What the widget's usage ring draws: answers used out of today's allowance.
const usageOf = (budget) => (budget
    ? { used: budget.used, cap: budget.cap, unlimited: budget.unlimited }
    : null)

const off = (res) => res.json({
    success: false,
    enabled: false,
    message: "The kitchen helper is off right now.",
})

const cartCountOf = async (userId) => {
    if (!userId) return 0
    const user = await userModel.findById(userId)
    return Object.values(user?.cartData ?? {}).reduce((total, qty) => total + (Number(qty) || 0), 0)
}

// What is on and what is left. Never calls Claude, so production can be
// checked for free.
const assistantStatus = async (req, res) => {
    try {
        const who = whoOf(req)
        const budget = ASSISTANT_ENABLED ? await budgetFor(who) : null
        res.json({
            success: true,
            enabled: ASSISTANT_ENABLED,
            engine: ASSISTANT_ENGINE,
            ai: budget ? { left: Math.min(budget.ai, budget.globalAi), perDay: LIMITS.aiPerUserPerDay } : null,
            free: budget ? { left: budget.free, perDay: LIMITS.freePerUserPerDay } : null,
            usage: usageOf(budget),
            limits: NO_LIMITS ? "off" : "on",
            claude: ASSISTANT_ENABLED ? (await claudeReady() ? "ready" : claudeProblem() || "unavailable") : "off",
            opening: OPENING,
        })
    } catch (error) {
        console.log("assistant: status failed", error?.name ?? "")
        res.json({ success: false, message: "Could not read the assistant status" })
    }
}

// Paid orders only: an unpaid one is an abandoned checkout. userId comes from
// a verified token (middleware/optionalAuth.js), so these are the asker's own.
const ordersOf = async (userId) => {
    if (!userId) return null
    const orders = await orderModel.find({ userId, payment: true }).sort({ date: -1 }).limit(10).lean()
    return orders.map(summarise)
}

// One question. Free rules answer first; Claude only picks up what they
// cannot, and only while the budget allows.
const assistantAsk = async (req, res) => {
    if (!ASSISTANT_ENABLED) return off(res)
    try {
        const who = whoOf(req)
        const allowed = await checkAllowance(who, req.body?.message)
        if (!allowed.ok) {
            return res.json({ success: true, text: allowed.message, options: OPENING.options, reason: allowed.reason, usage: usageOf(allowed.budget) })
        }
        // The answer below is this user's next one, so count it in the ring.
        const usage = allowed.budget && { ...usageOf(allowed.budget), used: allowed.budget.used + 1 }

        if (isOrderQuestion(allowed.text)) {
            const answer = orderReply(await ordersOf(req.body.userId))
            await recordAnswer(who, { usedAi: false })
            return res.json({ success: true, ...answer, source: "rules", usage })
        }

        const [dishes, cartCount, popular] = await Promise.all([
            foodModel.find({}).lean().then((rows) => rows.map(withFacts)),
            cartCountOf(req.body.userId),
            popularity().catch(() => null),
        ])

        if (ASSISTANT_ENGINE !== "claude") {
            const answer = ruleAnswer(allowed.text, { dishes, cartCount, counts: popular?.all ?? null, trending: popular?.week ?? null })
            if (answer) {
                await recordAnswer(who, { usedAi: false })
                return res.json({ success: true, ...answer, source: "rules", usage })
            }
        }

        if (ASSISTANT_ENGINE === "rules") {
            return res.json({
                success: true,
                text: "I can look up a dish, tell you what is in it, or help you pick something. Try naming a dish, or choose one of these.",
                options: OPENING.options,
                source: "rules",
                usage,
            })
        }

        if (!allowed.canUseAi) {
            await recordAnswer(who, { usedAi: false })
            return res.json({
                success: true,
                text: "The demo's AI answers are used up for today, but I can still look up a dish, check your slip or find your order.",
                options: OPENING.options,
                source: "capped",
                usage,
            })
        }

        // Over to Claude, with read-only tools over the live menu.
        const ai = await claudeAnswer(allowed.text, {
            dishes,
            counts: popular?.all ?? null,
            trending: popular?.week ?? null,
            orders: await ordersOf(req.body.userId),
        })

        if (ai.text) {
            await recordAnswer(who, { usedAi: true, tokens: ai.tokens })
            // A confirm card takes the place of the next-step choices.
            const options = ai.proposal ? undefined : followUps(ai.dish)
            return res.json({ success: true, text: ai.text, dish: ai.proposal ? undefined : ai.dish, dishes: ai.proposal ? undefined : ai.dishes, proposal: ai.proposal, options, source: "claude", usage })
        }

        // Claude could not be reached or had nothing: answer for free rather
        // than spending the customer's AI allowance on a failure.
        console.log("assistant: claude gave no answer -", ai.error ?? "unknown")
        await recordAnswer(who, { usedAi: false, tokens: ai.tokens ?? 0 })
        return res.json({
            success: true,
            text: "I cannot work that one out from the menu. Try naming a dish, or pick one of these.",
            options: OPENING.options,
            source: "fallback",
            usage,
        })
    } catch (error) {
        console.log("assistant: ask failed", error?.name ?? "")
        res.json({ success: false, message: "The kitchen helper tripped over itself. Try again." })
    }
}

// Puts a confirmed order on the signed-in customer's slip, re-checked here:
// every dish must still be on the menu.
const assistantConfirm = async (req, res) => {
    if (!ASSISTANT_ENABLED) return off(res)
    try {
        const { userId } = req.body
        if (!userId) return res.json({ success: false, message: "Sign in first and I will do it." })
        const lines = cleanLines(req.body.items)
        if (!lines) return res.json({ success: false, message: "I could not read that order." })
        const onMenu = await foodModel.countDocuments({ _id: { $in: lines.map((l) => l.foodId) } })
        if (onMenu !== lines.length) return res.json({ success: false, message: "One of those dishes is not on the menu any more." })
        const user = await userModel.findById(userId)
        if (!user) return res.json({ success: false, message: "Sign in again and I will sort it." })
        await userModel.findByIdAndUpdate(userId, { cartData: addLines(user.cartData ?? {}, lines) })
        res.json({ success: true })
    } catch (error) {
        console.log("assistant: confirm failed", error?.name ?? "")
        res.json({ success: false, message: "Could not save your order" })
    }
}

export { assistantAsk, assistantConfirm, assistantStatus }
