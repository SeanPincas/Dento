import { customerName, orderNumber } from './orders'

// What goes on a kitchen order ticket (KOT): only what the cooks need.
export const ticketOf = (order, printedAt = new Date()) => {
  const a = order.address ?? {}
  const time = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  return {
    number: orderNumber(order._id),
    placed: `${new Date(order.date).toLocaleDateString([], { day: '2-digit', month: 'short' })} ${time(order.date)}`,
    printed: time(printedAt),
    items: order.items.map((item) => ({ key: item._id ?? item.name, qty: Number(item.quantity) || 0, name: item.name, category: item.category })),
    count: order.items.reduce((n, item) => n + (Number(item.quantity) || 0), 0),
    customer: customerName(a),
    area: [a.city, a.province].filter(Boolean).join(', '),
    paid: Boolean(order.payment),
  }
}
