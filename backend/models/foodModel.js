import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
    name: {type: String,required:true},
    description: {type: String,required:true},
    price: {type: Number,required:true},
    image: {type: String,required:true},
    category: {type: String,required:true},
    // Set by the admin on the dish form; shown on the menu card.
    rating: {type: Number, default: 4, min: 0, max: 5},

    // What the dish is made of. The AI assistant answers ingredient, allergen
    // and nutrition questions from these fields only (context/ai-assistant-plan.md):
    // an empty field means "the kitchen has not listed it", never zero.
    ingredients: {type: [String], default: []},
    allergens: {type: [String], default: []},
    diet: {type: [String], default: []},
    heat: {type: Number, default: 0, min: 0, max: 3},
    preparation: {type: String, default: ""},
    servingNote: {type: String, default: ""},
    nutrition: {type: Object, default: {}},      // per serving; only the numbers filled in
    // Derived facts (allergens, nutrients, watch flags, diet) are computed
    // from ingredients at read time, never stored. These two are the escape
    // hatch for the odd dish where the rule is wrong.
    extraNutrients: { type: [String], default: [] },
    extraWatch: { type: [String], default: [] },
    nutritionSource: {type: String, default: ""} // e.g. "estimated by the kitchen"
})

const foodModel = mongoose.models.food || mongoose.model("food",foodSchema)

export default foodModel;