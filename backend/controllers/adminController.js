import jwt from "jsonwebtoken"
import crypto from "crypto"

// Admin sign-in for /admin. There are no admin accounts in the database: the
// email and password are the ADMIN_EMAIL and ADMIN_PASSWORD settings on the
// server (backend/.env locally, Render's environment when deployed). Without
// both, admin sign-in is switched off.
const ADMIN_SESSION = "12h"
const MAX_TRIES = 10                    // wrong passwords per IP...
const TRY_WINDOW_MS = 15 * 60 * 1000    // ...per 15 minutes
const attempts = new Map()              // ip -> timestamps of failed tries

const recentFailures = (ip) => {
    const now = Date.now()
    const recent = (attempts.get(ip) ?? []).filter((t) => now - t < TRY_WINDOW_MS)
    attempts.set(ip, recent)
    return recent
}

// Compare without leaking how much of the password matched.
const samePassword = (given, expected) => {
    const a = crypto.createHash("sha256").update(String(given)).digest()
    const b = crypto.createHash("sha256").update(String(expected)).digest()
    return crypto.timingSafeEqual(a, b)
}

const adminLogin = (req, res) => {
    const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase()
    const expected = process.env.ADMIN_PASSWORD
    if (!expectedEmail || !expected) {
        return res.json({ success: false, message: "Admin sign-in is not set up (ADMIN_EMAIL and ADMIN_PASSWORD are needed on the server)." })
    }
    if (recentFailures(req.ip).length >= MAX_TRIES) {
        return res.json({ success: false, message: "Too many wrong passwords. Try again in 15 minutes." })
    }
    const email = String(req.body?.email ?? "").trim().toLowerCase()
    // Check both every time, and give one answer, so neither can be guessed alone.
    const emailOk = samePassword(email, expectedEmail)
    const passwordOk = samePassword(req.body?.password ?? "", expected)
    if (!emailOk || !passwordOk) {
        attempts.get(req.ip).push(Date.now())
        return res.json({ success: false, message: "Wrong email or password" })
    }
    attempts.delete(req.ip)
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: ADMIN_SESSION })
    res.json({ success: true, token })
}

export { adminLogin }
