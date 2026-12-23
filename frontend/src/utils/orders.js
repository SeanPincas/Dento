// Reading an order the same way on My Orders and in the chat.

// Order status text (set by the kitchen/admin) → step 0, 1 or 2.
// New orders are "Food Processing"; "Out for delivery" and "Delivered" follow.
// "Cancelled" (set by the admin) is not a step; see isCancelled.
export const isCancelled = (status = '') => status.toLowerCase().startsWith('cancel')
export const stepOf = (status = '') => {
  const s = status.toLowerCase()
  if (s.includes('out for') || s.includes('on the way')) return 1
  if (s.includes('deliver')) return 2
  return 0
}

// A short, readable order number from the database id.
export const orderNumber = (id) => `D-${String(id).slice(-6).toUpperCase()}`

export const formatOrderDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const today = new Date()
  if (date.toDateString() === today.toDateString()) return `Today, ${time}`
  return `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`
}
