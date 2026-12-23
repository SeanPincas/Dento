import express from "express"
import {addFood, listFood, updateFood, removeFood, ingredientTable} from "../controllers/foodController.js"
import multer from "multer"
import adminAuth from "../middleware/adminAuth.js"

const foodRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
    destination:"uploads",
    filename:(req,file,cb)=>{
        return cb(null,`${Date.now()}${file.originalname}`)
    }
})

const upload = multer({storage: storage})

// Changing the menu is admin-only; the check runs before the upload is saved.
foodRouter.post("/add", adminAuth, upload.single("image"), addFood)
foodRouter.get("/list",listFood)
foodRouter.get("/ingredients", ingredientTable)
foodRouter.post("/update", adminAuth, upload.single("image"), updateFood)
foodRouter.post("/remove", adminAuth, removeFood)




export default foodRouter;
