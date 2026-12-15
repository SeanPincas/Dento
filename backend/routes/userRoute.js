import express from "express"
import {loginUser, registerUser, guestLogin} from "../controllers/userController.js"

const userRouter = express.Router()

userRouter.post("/register", registerUser)
userRouter.post("/login", loginUser)
userRouter.post("/guest", guestLogin)

export default userRouter