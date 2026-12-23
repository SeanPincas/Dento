import express from "express"
import cors from "cors"
import fs from "fs"
import path from "path"
import { connectDB } from "./config/db.js"
import foodRouter from "./routes/foodRoute.js"
import userRouter from "./routes/userRoute.js"
import 'dotenv/config.js'
import cartRouter from "./routes/cartRoute.js"
import orderRouter from "./routes/orderRoute.js"
import adminRouter from "./routes/adminRoute.js"
import assistantRouter from "./routes/assistantRoute.js"


// app config
const app = express()
const port = process.env.PORT || 4000

// Behind Render's proxy: read the visitor's real IP (used by the guest limit).
app.set("trust proxy", 1)

// middleware
app.use(express.json()) // request from front to back is parsed
app.use(cors()) // access backend from any backend

// DB connection
connectDB();

// API endpoint
app.use("/api/food",foodRouter)
app.use("/api/assistant",assistantRouter)
// Dish photos. The database stores the original names (…png); when a WebP
// copy sits next to the file (backend/scripts/convert-uploads-webp.py) and
// the browser accepts WebP, send that instead: ~10x smaller, same picture.
const UPLOADS_DIR = path.resolve("uploads")
app.use("/images", (req, res, next) => {
    const name = path.basename(decodeURIComponent(req.path))
    if (!/\.(png|jpe?g)$/i.test(name)) return next()
    res.setHeader("Vary", "Accept")
    if (!req.accepts("image/webp")) return next()
    const webp = path.join(UPLOADS_DIR, name.replace(/\.(png|jpe?g)$/i, ".webp"))
    if (!fs.existsSync(webp)) return next()
    res.sendFile(webp, { maxAge: "7d" })
})
// Photo names are unique (upload time + name), so browsers may keep them a week.
app.use("/images",express.static('uploads', { maxAge: "7d" }))
app.use("/api/user",userRouter)
app.use("/api/cart",cartRouter)
app.use("/api/order",orderRouter)
app.use("/api/admin",adminRouter)

app.get("/", (req, res) => {
    res.send("API Working")
})

app.listen(port, () => {
    console.log(`Server Started on http://localhost:${port}`)
})



