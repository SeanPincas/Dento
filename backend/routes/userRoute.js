import express from "express"
import {loginUser, registerUser, guestLogin, getProfile} from "../controllers/userController.js"
import authMiddleware from "../middleware/auth.js"

const userRouter = express.Router()

userRouter.post("/register", registerUser)
userRouter.post("/login", loginUser)
userRouter.post("/guest", guestLogin)
userRouter.post("/me", authMiddleware, getProfile)

export default userRouter