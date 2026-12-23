import dns from "dns"
import { LIMITS, MODEL } from "../../config/assistant.js"

// IPv6 first can hang on some hosts; keep the one call predictable.
dns.setDefaultResultOrder?.("ipv4first")

let client = null
let loadError = ""

// The SDK is optional: the server must boot and serve free answers without
// it. It is loaded the first time Claude is actually needed.
const getClient = async () => {
    if (client) return client
    const key = (process.env.ANTHROPIC_API_KEY || "").trim()
    if (!key) {
        loadError = "no_key"
        return null
    }
    try {
        const { default: Anthropic } = await import("@anthropic-ai/sdk")
        client = new Anthropic({
            apiKey: key,
            timeout: LIMITS.timeoutMs,
            maxRetries: 0, // a retry is a second bill
        })
        return client
    } catch (error) {
        loadError = "no_sdk"
        console.log("assistant: Anthropic SDK not installed")
        return null
    }
}

export const claudeReady = async () => Boolean(await getClient())
export const claudeProblem = () => loadError

// The only place a model id is set. Anything else is refused, whatever an
// environment variable says.
export const askClaude = async ({ system, messages, tools }) => {
    const anthropic = await getClient()
    if (!anthropic) return { ok: false, reason: loadError || "unavailable" }

    try {
        const response = await anthropic.messages.create({
            model: MODEL,
            max_tokens: LIMITS.maxTokens,
            system,
            messages,
            ...(tools?.length ? { tools } : {}),
        })
        const usage = response.usage ?? {}
        const tokens = (usage.input_tokens ?? 0) + (usage.output_tokens ?? 0)
        console.log(`assistant: claude ok, ${tokens} tokens`) // counts only, never the text
        return { ok: true, response, tokens }
    } catch (error) {
        // Status and type only: never the message, which can echo user text.
        console.log("assistant: claude error", error?.status ?? "", error?.name ?? "", error?.cause?.code ?? "")
        return { ok: false, reason: "error" }
    }
}
