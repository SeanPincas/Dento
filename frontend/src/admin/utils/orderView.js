// Display helpers for an order's dishes and money, shared by the order row,
// the dish preview and the kitchen ticket.
export const STEP_COLORS = ['#e0a23a', '#2f7fc4', '#3f8f3a']
export const CANCELLED_COLOR = '#b8452a'

export const lineTotal = (item) => (Number(item.price) || 0) * (Number(item.quantity) || 0)
export const dishCount = (order) => order.items.reduce((n, item) => n + (Number(item.quantity) || 0), 0)

// The order amount includes delivery; what's left after the dishes is the fee.
export const moneyOf = (order) => {
  const subtotal = order.items.reduce((t, item) => t + lineTotal(item), 0)
  const total = Number(order.amount) || 0
  return { subtotal, delivery: Math.max(0, total - subtotal), total }
}
