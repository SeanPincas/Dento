import { log } from "console";
import { withFacts } from "../utils/deriveFacts.js"
import { INGREDIENTS, PREPARATION_WATCH } from "../config/ingredients.js"
import { NUTRIENT_NOTES, WATCH_NOTES } from "../config/nutrientNotes.js"
import foodModel from "../models/foodModel.js";
import fs from 'fs';
import { ALLERGENS, DIETS, parseFreeList, parseHeat, parseList, parseNutrition, parsePreparation } from "../config/dishFacts.js";

// The dish facts the assistant reads. Unknown or blank values are dropped, so
// a field is either true or absent.
// Allergens and diet are derived from the ingredients at read time, so the
// slip no longer sends them. They are still accepted here as an override for
// anything the table gets wrong — absent means "leave it to the derivation".
const dishFacts = (body) => ({
    ingredients: parseFreeList(body.ingredients),
    ...(body.allergens === undefined ? {} : { allergens: parseList(body.allergens, ALLERGENS) }),
    ...(body.diet === undefined ? {} : { diet: parseList(body.diet, DIETS) }),
    heat: parseHeat(body.heat),
    preparation: parsePreparation(body.preparation),
    servingNote: String(body.servingNote ?? "").trim().slice(0, 120),
    nutrition: parseNutrition(body.nutrition),
    nutritionSource: String(body.nutritionSource ?? "").trim().slice(0, 80),
});

// Add food item
const addFood = async (req, res) => {
    try {
        const image_filename = req.file?.filename || ''; // Handle case when no file uploaded

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: req.body.category,
            rating: Number(req.body.rating) || 4,
            ...dishFacts(req.body),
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
        const foods = await foodModel.find({}).lean()
        // Allergens, nutrients, watch flags and diet are derived here rather
        // than stored, so a correction in config/ingredients.js reaches every
        // dish on the next request.
        res.json({success:true,data:foods.map(withFacts)})
    } catch (error) {
        console.log(error)
        res.json({success:false,message:"Error"})
    }
}

// Update a dish. The photo is optional: without a new file the dish keeps
// the one it has, and with one the old file (and its WebP copy) is deleted.
const updateFood = async (req, res) => {
    try {
        const { id, name, description, price, category, rating } = req.body;
        const food = await foodModel.findById(id);
        if (!food) return res.json({ success: false, message: "Dish not found" });

        const changes = { name, description, price, category, rating };
        Object.keys(changes).forEach((key) => changes[key] === undefined && delete changes[key]);
        // The dish form always posts the facts, so they are replaced wholesale.
        Object.assign(changes, dishFacts(req.body));

        if (req.file?.filename) {
            const old = food.image;
            changes.image = req.file.filename;
            if (old) {
                fs.unlink(`uploads/${old}`, () => {});
                fs.unlink(`uploads/${old.replace(/\.(png|jpe?g)$/i, ".webp")}`, () => {});
            }
        }

        await foodModel.findByIdAndUpdate(id, changes);
        res.json({ success: true, message: "Dish updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error updating the dish" });
    }
};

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

// The dish slip previews what an ingredient brings as you type it, so it
// needs the table. Served rather than bundled: one source of truth.
const ingredientTable = async (req, res) => {
    try {
        res.json({
            success: true,
            ingredients: INGREDIENTS,
            preparationWatch: PREPARATION_WATCH,
            nutrientNotes: NUTRIENT_NOTES,
            watchNotes: WATCH_NOTES,
        })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Error" })
    }
}

export { addFood, listFood, updateFood, removeFood, ingredientTable };
