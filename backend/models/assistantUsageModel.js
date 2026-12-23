import mongoose from "mongoose"

// One row per who-and-when. `who` is a user id, or sha256(ip + salt) for a
// guest — a raw IP is never stored. Rows expire after 40 days.
const assistantUsageSchema = new mongoose.Schema({
    who: { type: String, required: true },
    day: { type: String, required: true },     // 2026-12-21, Manila
    month: { type: String, required: true },   // 2026-12
    free: { type: Number, default: 0 },
    ai: { type: Number, default: 0 },
    tokens: { type: Number, default: 0 },
    minute: { type: String, default: "" },
    minuteCount: { type: Number, default: 0 },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 40 * 24 * 60 * 60 * 1000) },
})

assistantUsageSchema.index({ who: 1, day: 1 }, { unique: true })
assistantUsageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const assistantUsageModel = mongoose.models.assistantusage || mongoose.model("assistantusage", assistantUsageSchema)
export default assistantUsageModel
