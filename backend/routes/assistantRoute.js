import express from "express"
import optionalAuth from "../middleware/optionalAuth.js"
import { assistantAsk, assistantConfirm, assistantStatus } from "../controllers/assistantController.js"

const assistantRouter = express.Router()

// Guests may ask; a token is read when it is there (context/ai-assistant-plan.md).
assistantRouter.get("/status", optionalAuth, assistantStatus)
assistantRouter.post("/", optionalAuth, assistantAsk)
assistantRouter.post("/confirm", optionalAuth, assistantConfirm)

export default assistantRouter
