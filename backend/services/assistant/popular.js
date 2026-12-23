import orderModel from "../../models/orderModel.js"

// How often each dish has actually been sent out. Paid orders only, so an
// abandoned checkout never makes something look popular.
//
// One aggregate per five minutes at most: a question about the best seller
// must not put a collection scan behind every message.
const CACHE_MS = 5 * 60 * 1000
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

let cache = { at: 0, all: new Map(), week: new Map() }

export const popularity = async () => {
    if (cache.at && Date.now() - cache.at < CACHE_MS) return cache

    const since = Date.now() - WEEK_MS
    const orders = await orderModel.find({ payment: true }).select("items date").lean()
    const all = new Map()
    const week = new Map()

    for (const order of orders) {
        const recent = new Date(order.date).getTime() >= since
        for (const item of order.items ?? []) {
            const name = item?.name
            if (!name) continue
            const qty = Number(item.quantity) || 1
            all.set(name, (all.get(name) ?? 0) + qty)
            if (recent) week.set(name, (week.get(name) ?? 0) + qty)
        }
    }

    cache = { at: Date.now(), all, week }
    return cache
}
