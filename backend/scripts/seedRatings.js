// Gives every dish a made-up rating for the demo, in a fixed mix: about 5% are
// 2 stars, 20% are 3, 45% are 4 and 30% are 5. Which dish gets which is random.
//
//   node scripts/seedRatings.js            # dry run, prints the mix
//   node scripts/seedRatings.js --write    # applies it
//
// It overwrites every rating, including ones set in the admin, and each run
// deals them out again.
import "dotenv/config"
import mongoose from "mongoose"
import foodModel from "../models/foodModel.js"

const write = process.argv.includes("--write")
const MIX = [[2, 0.05], [3, 0.2], [4, 0.45], [5, 0.3]]

// Exact counts that add up to the number of dishes: round down, then hand the
// leftovers to the largest remainders.
const deal = (total) => {
    const rows = MIX.map(([stars, share]) => ({ stars, n: Math.floor(total * share), rest: (total * share) % 1 }))
    let left = total - rows.reduce((sum, r) => sum + r.n, 0)
    for (const row of [...rows].sort((a, b) => b.rest - a.rest)) {
        if (left <= 0) break
        row.n += 1
        left -= 1
    }
    const ratings = rows.flatMap((r) => Array(r.n).fill(r.stars))
    for (let i = ratings.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[ratings[i], ratings[j]] = [ratings[j], ratings[i]]
    }
    return { ratings, rows }
}

const run = async () => {
    if (!process.env.MONGODB_URI) {
        console.log("No MONGODB_URI — run this from the backend folder with your .env in place.")
        process.exit(1)
    }
    await mongoose.connect(process.env.MONGODB_URI)

    const dishes = await foodModel.find({}, { name: 1 }).lean()
    const { ratings, rows } = deal(dishes.length)

    if (write && dishes.length) {
        await foodModel.bulkWrite(dishes.map((dish, i) => ({
            updateOne: { filter: { _id: dish._id }, update: { $set: { rating: ratings[i] } } },
        })))
    }

    console.log(`menu: ${dishes.length} dishes`)
    rows.forEach((r) => console.log(`  ${r.stars} stars: ${r.n}`))
    console.log(write ? "Ratings saved." : "\nDry run. Add --write to apply.")

    await mongoose.disconnect()
}

run().catch(async (error) => {
    console.log("seed failed:", error?.message ?? error)
    await mongoose.disconnect().catch(() => {})
    process.exit(1)
})
