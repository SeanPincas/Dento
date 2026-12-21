// Everything the assistant is allowed to spend, in one place.
// The numbers come from context/ai-assistant-plan.md (portfolio-minimum).
const num = (value, fallback) => {
    const n = Number(value)
    return Number.isFinite(n) && n >= 0 ? n : fallback
}

// Must be exactly "true": a missing or mistyped value leaves it off.
export const ASSISTANT_ENABLED = process.env.ASSISTANT_ENABLED === "true"

// rules = free answers only · claude = AI only · hybrid = rules first, then AI
const ENGINES = ["rules", "claude", "hybrid"]
export const ASSISTANT_ENGINE = ENGINES.includes(process.env.ASSISTANT_ENGINE) ? process.env.ASSISTANT_ENGINE : "hybrid"

// Haiku only. Never read a model id from the environment.
export const MODEL = "claude-haiku-5-5"

export const LIMITS = {
    freePerUserPerDay: num(process.env.ASSISTANT_GUEST_FREE_DAILY, 5),
    aiPerUserPerDay: num(process.env.ASSISTANT_GUEST_AI_DAILY, 3),
    aiGlobalPerDay: num(process.env.ASSISTANT_GLOBAL_DAILY_LIMIT, 25),
    tokensPerMonth: num(process.env.ASSISTANT_MONTHLY_TOKEN_CAP, 50000),
    messagesPerMinute: 5,
    messageChars: 300,
    maxTokens: 500,
    timeoutMs: 20000,
    toolCalls: 3,
}

export const IP_SALT = process.env.ASSISTANT_IP_SALT || process.env.JWT_SECRET || "dento-assistant"

// Day and month keys in Manila time, so "today" matches the shop's day.
const parts = (date = new Date()) => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
}).format(date)

export const dayKey = (date) => parts(date)
export const monthKey = (date) => parts(date).slice(0, 7)
