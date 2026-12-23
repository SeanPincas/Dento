// Everything the assistant is allowed to spend, in one place.
// The numbers come from context/ai-assistant-plan.md (portfolio-minimum).
const num = (value, fallback) => {
    const n = Number(value)
    return Number.isFinite(n) && n >= 0 ? n : fallback
}

// Trimmed, because a .env written on Windows ends its lines with \r.
// Returns undefined rather than "" for a missing value: Number("") is 0, so
// an empty string here would silently set every limit below to zero.
const env = (name) => {
    const value = (process.env[name] || "").trim()
    return value || undefined
}

export const ASSISTANT_ENABLED = env("ASSISTANT_ENABLED") === "true"

// rules = free answers only · claude = AI only · hybrid = rules first, then AI
const ENGINES = ["rules", "claude", "hybrid"]
export const ASSISTANT_ENGINE = ENGINES.includes(env("ASSISTANT_ENGINE")) ? env("ASSISTANT_ENGINE") : "hybrid"

// Haiku only. Never read a model id from the environment.
export const MODEL = "claude-haiku-5-5"

export const LIMITS = {
    freePerUserPerDay: num(env("ASSISTANT_GUEST_FREE_DAILY"), 5),
    aiPerUserPerDay: num(env("ASSISTANT_GUEST_AI_DAILY"), 3),
    aiGlobalPerDay: num(env("ASSISTANT_GLOBAL_DAILY_LIMIT"), 25),
    tokensPerMonth: num(env("ASSISTANT_MONTHLY_TOKEN_CAP"), 50000),
    messagesPerMinute: 5,
    messageChars: 300,
    maxTokens: 500,
    timeoutMs: 20000,
    toolCalls: 3,
}

// DEVELOPMENT ONLY. Set ASSISTANT_NO_LIMITS=true in backend/.env to answer
// without any per-user cap while building. It shouts on every boot, the
// status endpoint reports it, and the widget shows a dev ring instead of a
// usage ring — three reminders to take it out before this is public.
export const NO_LIMITS = env("ASSISTANT_NO_LIMITS") === "true"

if (NO_LIMITS && ASSISTANT_ENABLED) {
    console.log("  !!  assistant: LIMITS ARE OFF (ASSISTANT_NO_LIMITS=true) - development only, remove before deploying")
}

export const IP_SALT = env("ASSISTANT_IP_SALT") || env("JWT_SECRET") || "dento-assistant"

// Day and month keys in Manila time, so "today" matches the shop's day.
const parts = (date = new Date()) => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
}).format(date)

export const dayKey = (date) => parts(date)
export const monthKey = (date) => parts(date).slice(0, 7)
