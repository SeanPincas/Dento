import userModel from "../models/userModel.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import validator from "validator"
import crypto from "crypto"

const GUEST_LIFETIME_MS = 3 * 24 * 60 * 60 * 1000 // same as the sign-in token
const GUEST_LIMIT = 10                              // guest accounts per IP...
const GUEST_WINDOW_MS = 60 * 60 * 1000              // ...per hour
const guestRequests = new Map()                     // ip -> recent timestamps

// login user
const loginUser = async (req, res) => {
    const {email,password} = req.body
    try {
        const user = await userModel.findOne({email})

        if (!user) {
            return res.json({success:false,message:"User Email Doesn't Exist"})
        }

        const isMatch = await bcrypt.compare(password,user.password)

        if (!isMatch) {
            return res.json({success:false,message:"Invalid Password"})
        }

        const token = createToken(user._id)
        res.json({success:true,token})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error Login"})
        
    }
}

// create token
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '3d' }); // Optional expiry
}

// register user
const registerUser = async (req, res) => {
    const { name, password, email } = req.body
    try {

        // checking if user already exists in the database
        const exists = await userModel.findOne({ email })
        if (exists) {
            return res.json({ success: false, message: "User already exists" })
        }

        // validating email format and strong password
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Please Strong Password more than 8 value" })
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        // new user
        const newUser = new userModel({
            name: name,
            email: email,
            password: hashedPassword
        })

        // saved user into the database
        const user = await newUser.save()
        const token = createToken(user._id)
        res.json({ success: true, token })

    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error Register"})
    }
}

// True when this IP has made too many guest accounts in the last hour.
const tooManyGuests = (ip) => {
    const now = Date.now()
    const recent = (guestRequests.get(ip) ?? []).filter((t) => now - t < GUEST_WINDOW_MS)
    if (recent.length >= GUEST_LIMIT) {
        guestRequests.set(ip, recent)
        return true
    }
    recent.push(now)
    guestRequests.set(ip, recent)
    return false
}

// continue as guest: a throwaway account so visitors (and recruiters) can try
// the whole order flow without signing up. It is deleted automatically after
// 3 days.
const guestLogin = async (req, res) => {
    try {
        if (tooManyGuests(req.ip)) {
            return res.json({ success: false, message: "Too many guest sessions from this network. Please try again in an hour." })
        }

        // A random password nobody knows: guest accounts can't be signed in to again.
        const salt = await bcrypt.genSalt(10)
        const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), salt)

        const guest = await new userModel({
            name: "Guest",
            email: `guest-${crypto.randomUUID()}@guest.dento.local`,
            password,
            isGuest: true,
            expiresAt: new Date(Date.now() + GUEST_LIFETIME_MS),
        }).save()

        res.json({ success: true, token: createToken(guest._id), guest: true })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error starting a guest session" })
    }
}

// signed-in user's name for the profile menu (email only for real accounts)
const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("name email isGuest")
        if (!user) return res.json({ success: false, message: "User not found" })
        res.json({ success: true, data: { name: user.name, email: user.isGuest ? "" : user.email, isGuest: user.isGuest } })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Error loading profile" })
    }
}

export {loginUser, registerUser, guestLogin, getProfile}