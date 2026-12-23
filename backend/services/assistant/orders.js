// The signed-in customer's own orders, read out in the chat. Only the dishes,
// total, status and date are used: never the delivery address.

const ASKING = /\b(?:my|current)\b.*\b(?:orders?|delivery)\b|\bwhere(?:'s| is| are)?\b.*\b(?:order|food|delivery)\b|\btrack\b|\border (?:status|list|history)\b/i
const CHANGING = /\b(?:add|remove|take|delete|put|cancel|change|slip|cart|basket)\b/i

export const isOrderQuestion = (message) => ASKING.test(message) && !CHANGING.test(message)

const STATE = { "Food Processing": "being prepared", "Out for delivery": "on the way", Delivered: "delivered", Cancelled: "cancelled" }
const FINISHED = ["Delivered", "Cancelled"]

// What both the rules and Claude are allowed to see of an order.
export const summarise = (order) => ({
    placed: new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "Asia/Manila" }).format(new Date(order.date)),
    status: STATE[order.status] ?? String(order.status).toLowerCase(),
    total: order.amount,
    items: (order.items ?? []).map((item) => `${item.quantity}x ${item.name}`),
    current: !FINISHED.includes(order.status),
})

const block = (order) => `${order.placed}, ${order.status} (₱${order.total}):\n${order.items.map((item) => `- ${item}`).join("\n")}`

// orders: summaries, newest first. null means nobody is signed in.
export const orderReply = (orders) => {
    const options = ["Browse the menu", "What is on my slip", "Help me choose"]
    if (!orders) return { text: "Sign in and I can read your orders out to you.", options }
    if (!orders.length) return { text: "You have not placed an order yet.", options }

    const current = orders.filter((o) => o.current)
    if (!current.length) return { text: `Nothing is on the way right now. Your last order was:\n${block(orders[0])}`, options }

    const shown = current.slice(0, 3)
    const more = current.length > shown.length ? `\nThe other ${current.length - shown.length} are under My Orders.` : ""
    const lead = current.length === 1 ? "You have 1 order in progress." : `You have ${current.length} orders in progress.`
    return { text: `${lead}\n${shown.map(block).join("\n")}${more}`, options }
}
