import { formatPrice } from '../../utils/format'
import { customerName, isCancelled, stepOf } from './orders'
import { bucketsOf, periodOf } from './period'

export const amountOf = (o) => Number(o.amount) || 0
export const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)

// A regular orders often *now*: at least REGULAR_WEEK paid orders in the last
// 7 days, or REGULAR_MONTH in the last 30. Lifetime totals don't count, so
// 100 orders spread over years is not a regular.
export const REGULAR_WEEK = 3
export const REGULAR_MONTH = 10
const DAY_MS = 24 * 60 * 60 * 1000

export const findRegulars = (customers, now = Date.now()) => [...customers]
  .map((c) => ({
    id: c.id,
    name: c.name,
    week: c.dates.filter((d) => now - d < 7 * DAY_MS).length,
    month: c.dates.filter((d) => now - d < 30 * DAY_MS).length,
  }))
  .filter((c) => c.week >= REGULAR_WEEK || c.month >= REGULAR_MONTH)
  .sort((a, b) => b.week - a.week || b.month - a.month)

// Everything on the Stats page for one period, counting paid orders only.
// "In progress" and the waiting list are always about right now.
export const computeStats = (orders, range, menu = []) => {
  // Cancelled orders are left out of every number on the page.
  const all = (orders ?? []).filter((o) => !isCancelled(o))
  const paid = all.filter((o) => o.payment)
  const period = periodOf(range)
  const inRange = (o, start, end) => {
    const t = new Date(o.date)
    return (!start || t >= start) && (!end || t < end)
  }
  const sum = (list) => list.reduce((t, o) => t + amountOf(o), 0)

  const current = paid.filter((o) => inRange(o, period.start, period.end))
  const previous = period.prevStart ? paid.filter((o) => inRange(o, period.prevStart, period.start)) : null
  const unpaid = all.filter((o) => !o.payment && inRange(o, period.start, period.end)).length
  const revenue = sum(current)
  const active = paid.filter((o) => o.status !== 'Delivered')
  const preparing = active.filter((o) => stepOf(o.status) === 0).length

  const compare = (now, before, fmt = (n) => n) => {
    if (!previous) return null
    if (before === 0) return now === 0 ? `same as ${period.prevLabel}` : `vs ${fmt(before)} ${period.prevLabel}`
    const change = Math.round(((now - before) / before) * 100)
    return change === 0 ? `same as ${period.prevLabel}` : `${change > 0 ? "+" : ""}${change}% vs ${period.prevLabel}`
  }

  const unpaidList = all.filter((o) => !o.payment && inRange(o, period.start, period.end))
  const buckets = bucketsOf(range, period, paid).map((b) => {
    const list = current.filter((o) => inRange(o, b.start, b.end))
    const dropped = unpaidList.filter((o) => inRange(o, b.start, b.end)).length
    const tried = list.length + dropped
    return { ...b, total: sum(list), count: list.length, tried, rate: tried ? list.length / tried : null }
  })
  const tried = current.length + unpaidList.length

  // Busiest times: paid orders by weekday (Mon first) and hour.
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0))
  current.forEach((o) => {
    const t = new Date(o.date)
    heat[(t.getDay() + 6) % 7][t.getHours()] += 1
  })
  const heatMax = Math.max(0, ...heat.flat())

  // Revenue by category (dish prices only, without the delivery fee).
  const categories = new Map()
  current.forEach((o) => o.items.forEach((item) => {
    const name = item.category || 'Other'
    categories.set(name, (categories.get(name) ?? 0) + (Number(item.price) || 0) * (Number(item.quantity) || 0))
  }))
  const categoryTotal = [...categories.values()].reduce((t, v) => t + v, 0)
  const byCategory = [...categories].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total)

  // Where orders go: by city, as typed at checkout (tidied up).
  const cities = new Map()
  current.forEach((o) => {
    const raw = String(o.address?.city ?? '').trim().replace(/\s+/g, ' ')
    const name = raw ? raw.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown'
    const c = cities.get(name) ?? { name, count: 0, total: 0 }
    c.count += 1
    c.total += amountOf(o)
    cities.set(name, c)
  })
  const byCity = [...cities.values()].sort((a, b) => b.count - a.count || b.total - a.total).slice(0, 6)

  // Customers: everyone with a paid order in the period. New = their first
  // paid order ever falls in the period.
  const history = new Map()
  ;[...paid].sort((a, b) => new Date(a.date) - new Date(b.date)).forEach((o) => {
    const h = history.get(o.userId) ?? { id: o.userId, first: new Date(o.date), dates: [], name: '' }
    h.dates.push(new Date(o.date))
    h.name = customerName(o.address)
    history.set(o.userId, h)
  })
  const customers = [...new Set(current.map((o) => o.userId))].map((id) => history.get(id))
  const fresh = customers.filter((c) => inRange({ date: c.first }, period.start, period.end)).length
  const regulars = findRegulars(history.values())
  const itemCount = current.reduce((t, o) => t + o.items.reduce((n, i) => n + (Number(i.quantity) || 0), 0), 0)

  const dishes = new Map()
  current.forEach((o) => o.items.forEach((item) => {
    const d = dishes.get(item.name) ?? { name: item.name, image: item.image, qty: 0 }
    d.qty += Number(item.quantity) || 0
    dishes.set(item.name, d)
  }))
  const top = [...dishes.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
  // Lowest: every dish on the menu (so dishes nobody ordered show as 0),
  // fewest orders first.
  const lowest = (menu.length ? menu.map((m) => ({ name: m.name, image: m.image, qty: dishes.get(m.name)?.qty ?? 0 })) : [...dishes.values()])
    .sort((a, b) => a.qty - b.qty || a.name.localeCompare(b.name))
    .slice(0, 5)

  return {
    tiles: [
      { label: 'Orders', value: current.length, note: [compare(current.length, previous?.length ?? 0), unpaid ? `${unpaid} unpaid` : null].filter(Boolean).join(' · ') || 'paid orders' },
      { label: 'Revenue', value: formatPrice(revenue), note: compare(revenue, previous ? sum(previous) : 0, formatPrice) ?? 'paid orders' },
      { label: 'Average order', value: current.length ? formatPrice(Math.round(revenue / current.length)) : '—', note: 'per paid order' },
      { label: 'Items per order', value: current.length ? (itemCount / current.length).toFixed(1) : '—', note: `${itemCount} dishes in all` },
      { label: 'Customers', value: customers.length, note: `${fresh} new · ${regulars.length} regulars now` },
      { label: 'In progress now', value: active.length, note: `${preparing} preparing · ${active.length - preparing} on the way`, dark: true },
    ],
    buckets,
    bucketMax: Math.max(1, ...buckets.map((b) => b.total)),
    conversion: tried ? Math.round((current.length / tried) * 100) : null,
    tried,
    heat,
    heatMax,
    byCategory,
    categoryTotal,
    byCity,
    cityMax: Math.max(1, ...byCity.map((c) => c.count)),
    regulars: regulars.slice(0, 5),
    regularCount: regulars.length,
    top,
    lowest,
    topMax: Math.max(1, ...top.map((d) => d.qty)),
    queue: [...active].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 6),
    waiting: active.length,
  }
}
