// Writes the ingredient lists from config/dishIngredients.js onto the dishes
// in the database. Everything else — allergens, nutrients, watch flags, diet
// — is derived at read time and is never stored, so this script only fills
// what a person actually typed: what is in the dish, how it is cooked, how it
// is served, and the calorie estimate.
//
//   node scripts/seedDishFacts.js            # dry run, prints what would change
//   node scripts/seedDishFacts.js --write    # applies it
//   node scripts/seedDishFacts.js --write --force   # overwrites dishes already filled in
//
// Safe to run again: without --force it leaves any dish whose ingredients you
// have already edited in the admin exactly as it is.
import "dotenv/config"
import mongoose from "mongoose"
import foodModel from "../models/foodModel.js"
import { ingredientInfo } from "../config/ingredients.js"
import { CATEGORY_BASE, CATEGORY_WATCH, DISHES, ingredientsFor } from "../config/dishIngredients.js"

const write = process.argv.includes("--write")
const force = process.argv.includes("--force")

const run = async () => {
    if (!process.env.MONGODB_URI) {
        console.log("No MONGODB_URI — run this from the backend folder with your .env in place.")
        process.exit(1)
    }
    await mongoose.connect(process.env.MONGODB_URI)

    const dishes = await foodModel.find({}).lean()
    const seeded = new Set()
    let filled = 0
    let skipped = 0
    const unknownIngredients = new Set()

    for (const dish of dishes) {
        const entry = DISHES[dish.name]
        if (!entry) continue
        seeded.add(dish.name)

        if (dish.ingredients?.length && !force) {
            skipped += 1
            continue
        }

        const [, kcal, preparation, servingNote] = entry
        const ingredients = ingredientsFor(dish.name, dish.category) ?? []
        ingredients.filter((i) => !ingredientInfo(i)).forEach((i) => unknownIngredients.add(`${dish.name}: ${i}`))

        const changes = {
            ingredients,
            preparation: preparation || "",
            servingNote: servingNote || "",
            nutrition: { ...(dish.nutrition ?? {}), kcal },
            // Said out loud wherever the number is shown: these are typical
            // portions, not this kitchen's recipes weighed out.
            nutritionSource: "typical values, not measured",
            extraWatch: CATEGORY_WATCH[dish.category] ?? [],
        }

        filled += 1
        console.log(`${write ? "fill " : "would fill "} ${dish.name} — ${ingredients.length} ingredients, ~${kcal} kcal`)
        if (write) await foodModel.updateOne({ _id: dish._id }, { $set: changes })
    }

    const onMenuNotSeeded = dishes.filter((d) => !DISHES[d.name]).map((d) => d.name)
    const seededNotOnMenu = Object.keys(DISHES).filter((n) => !seeded.has(n))

    console.log("")
    console.log(`menu: ${dishes.length} dishes · seed covers ${Object.keys(DISHES).length}`)
    console.log(`${write ? "filled" : "would fill"}: ${filled}${skipped ? ` · left alone (already has ingredients): ${skipped}` : ""}`)
    if (onMenuNotSeeded.length) console.log(`on the menu with no seed entry: ${onMenuNotSeeded.join(", ")}`)
    if (seededNotOnMenu.length) console.log(`seed entries with no dish on the menu: ${seededNotOnMenu.join(", ")}`)
    if (unknownIngredients.size) console.log(`ingredients missing from the table: ${[...unknownIngredients].join(", ")}`)
    if (!write) console.log("\nDry run. Add --write to apply.")
    if (skipped && !force) console.log("Add --force to overwrite dishes that already have ingredients.")

    await mongoose.disconnect()
}

run().catch(async (error) => {
    console.log("seed failed:", error?.message ?? error)
    await mongoose.disconnect().catch(() => {})
    process.exit(1)
})
