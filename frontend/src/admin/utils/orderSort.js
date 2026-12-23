import { kitchenRank } from './orders'

// How the order list can be sorted. "Status order" is the default: Preparing,
// then On the way, then Delivered, with unpaid and cancelled last.
export const SORTS = [
  ['status', 'Status order'],
  ['new', 'Date: newest first'],
  ['old', 'Date: oldest first'],
  ['high', 'Total: highest first'],
  ['low', 'Total: lowest first'],
]

const timeOf = (order) => new Date(order.date).getTime() || 0
const amountOf = (order) => Number(order.amount) || 0

const COMPARE = {
  status: (a, b) => kitchenRank(a) - kitchenRank(b),
  new: (a, b) => timeOf(b) - timeOf(a),
  old: (a, b) => timeOf(a) - timeOf(b),
  high: (a, b) => amountOf(b) - amountOf(a),
  low: (a, b) => amountOf(a) - amountOf(b),
}

// Sorted copy. Orders that tie keep the order they arrived in (newest first),
// so e.g. "Status order" still reads newest-first inside each group.
export const sortOrders = (orders, key) => {
  const compare = COMPARE[key] ?? COMPARE.status
  return orders
    .map((order, i) => [order, i])
    .sort(([a, i], [b, j]) => compare(a, b) || i - j)
    .map(([order]) => order)
}
