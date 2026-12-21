// Order helpers shared by the admin pages.
export const STATUS_LABELS = {
  'Food Processing': 'Preparing',
  'Out for delivery': 'On the way',
  'Delivered': 'Delivered',
}
export const STATUSES = Object.keys(STATUS_LABELS)
export const stepOf = (status) => Math.max(0, STATUSES.indexOf(status))

// Cancelled sits outside the three steps: it stops the order (and stops it
// counting in revenue). Restoring puts it back at the first step.
export const CANCELLED = 'Cancelled'
export const isCancelled = (order) => order?.status === CANCELLED
// Where an order sits in the All list: Preparing, On the way, Delivered,
// then orders that never reached the kitchen (unpaid, cancelled).
export const kitchenRank = (order) => (isCancelled(order) ? 4 : !order.payment ? 3 : stepOf(order.status))

export const isActive = (order) => Boolean(order?.payment) && !isCancelled(order) && order.status !== 'Delivered'

export const orderNumber = (id) => `D-${String(id).slice(-6).toUpperCase()}`
export const customerName = (a = {}) => [a.firstName, a.lastName].filter(Boolean).join(' ') || 'Customer'

export const when = (value) => {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
}

export const ago = (value) => {
  const t = new Date(value).getTime()
  if (Number.isNaN(t)) return ''
  const min = Math.round((Date.now() - t) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  if (min < 24 * 60) return `${Math.floor(min / 60)} h ago`
  return when(value)
}

