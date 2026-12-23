import crypto from "crypto"
import assistantUsageModel from "../../models/assistantUsageModel.js"
import { IP_SALT, LIMITS, NO_LIMITS, dayKey, monthKey } from "../../config/assistant.js"

// Guests are counted per network, hashed with a salt: the raw IP is never
// stored or logged.
export const whoOf = (req) => {
    if (req.body?.userId) return `u:${req.body.userId}`
    const ip = req.ip || req.socket?.remoteAddress || "unknown"
    return `g:${crypto.createHash("sha256").update(ip + IP_SALT).digest("hex").slice(0, 32)}`
}

const todayRow = async (who) => {
    const day = dayKey()
    const row = await assistantUsageModel.findOneAndUpdate(
        { who, day },
        { $setOnInsert: { who, day, month: monthKey() } },
        { upsert: true, new: true },
    )
    return row
}

// Tokens used this month across everyone.
const monthTokens = async () => {
    const [sum] = await assistantUsageModel.aggregate([
        { $match: { month: monthKey() } },
        { $group: { _id: null, tokens: { $sum: "$tokens" } } },
    ])
    return sum?.tokens ?? 0
}

const globalAiToday = async () => {
    const [sum] = await assistantUsageModel.aggregate([
        { $match: { day: dayKey() } },
        { $group: { _id: null, ai: { $sum: "$ai" } } },
    ])
    return sum?.ai ?? 0
}

// What is left, without calling Claude. Used by the status endpoint and
// before every answer.
export const budgetFor = async (who) => {
    const row = await todayRow(who)
    const [tokens, globalAi] = await Promise.all([monthTokens(), globalAiToday()])
    return {
        used: (row.free ?? 0) + (row.ai ?? 0),
        cap: LIMITS.freePerUserPerDay + LIMITS.aiPerUserPerDay,
        unlimited: NO_LIMITS,
        free: Math.max(0, LIMITS.freePerUserPerDay - row.free),
        ai: Math.max(0, LIMITS.aiPerUserPerDay - row.ai),
        globalAi: Math.max(0, LIMITS.aiGlobalPerDay - globalAi),
        tokens: Math.max(0, LIMITS.tokensPerMonth - tokens),
        row,
    }
}

// One message a user may send. Returns why it cannot, or how it may be answered.
export const checkAllowance = async (who, text) => {
    const trimmed = String(text ?? "").trim()
    if (!trimmed) return { ok: false, reason: "empty", message: "Ask me something about the menu." }
    if (trimmed.length > LIMITS.messageChars) {
        return { ok: false, reason: "too_long", message: `Keep it under ${LIMITS.messageChars} characters and I will keep up.` }
    }

    const budget = await budgetFor(who)
    const row = budget.row

    // Development: every message goes through, and the AI is never withheld.
    if (NO_LIMITS) return { ok: true, text: trimmed, canUseAi: true, budget }

    const minute = new Date().toISOString().slice(0, 16)
    const count = row.minute === minute ? row.minuteCount : 0
    if (count >= LIMITS.messagesPerMinute) {
        return { ok: false, reason: "too_fast", message: "That is a lot of questions at once — give me a few seconds." }
    }

    await assistantUsageModel.updateOne(
        { _id: row._id },
        row.minute === minute ? { $inc: { minuteCount: 1 } } : { $set: { minute, minuteCount: 1 } },
    )

    return {
        ok: true,
        text: trimmed,
        canUseAi: budget.ai > 0 && budget.globalAi > 0 && budget.tokens > 0,
        budget,
    }
}

// Count an answer once it has been given.
export const recordAnswer = async (who, { usedAi = false, tokens = 0 } = {}) => {
    const inc = usedAi ? { ai: 1, tokens } : { free: 1 }
    await assistantUsageModel.updateOne({ who, day: dayKey() }, { $inc: inc })
}
