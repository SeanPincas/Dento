import { log } from "console";
import foodModel from "../models/foodModel.js";
import fs from 'fs';

// Add food item
const addFood = async (req, res) => {
    try {
        const image_filename = req.file?.filename || ''; // Handle case when no file uploaded

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: req.body.category,
            image: image_filename,
        });

        await food.save();
        res.json({ success: true, message: "Food Added" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error Not Added" });
    }
};

// All Food List
const listFood = async (req,res) => {
    try {
        const foods = await foodModel.find({})
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error)
        res.json({success:false,message:"Error"})
    }
}

// Remove Food Item
const removeFood = async(req,res) => {
    try {
        const food = await foodModel.findById(req.body.id) //find the foodModel using ID
        fs.unlink(`uploads/${food.image}`,() => {}) //delete image from the folder
        // ...and its WebP copy, if it has one (see scripts/convert-uploads-webp.py)
        fs.unlink(`uploads/${food.image.replace(/\.(png|jpe?g)$/i, ".webp")}`,() => {})

        await foodModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:"Food Removed"})

    } catch (error) {
        console.log(error)
        res.json({success:false,message:"Error"})
    }
}

export { addFood, listFood, removeFood};
