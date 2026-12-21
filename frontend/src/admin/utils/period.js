// Time periods for the Stats page and the chart columns inside each one.
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const RANGES = [
  ['day', 'Today'],
  ['week', 'This week'],
  ['month', 'This month'],
  ['year', 'This year'],
  ['all', 'All time'],
]

export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

// Calendar periods: today, this week (from Monday), this month, this year.
// Each also gives the period before it, for the "vs" comparison.
export const periodOf = (range, now = new Date()) => {
  const today = startOfDay(now)
  if (range === 'day') return { start: today, end: addDays(today, 1), prevStart: addDays(today, -1), prevLabel: 'yesterday' }
  if (range === 'week') {
    const start = addDays(today, -((today.getDay() + 6) % 7))
    return { start, end: addDays(start, 7), prevStart: addDays(start, -7), prevLabel: 'last week' }
  }
  if (range === 'month') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1)
    return { start, end: new Date(today.getFullYear(), today.getMonth() + 1, 1), prevStart: new Date(today.getFullYear(), today.getMonth() - 1, 1), prevLabel: 'last month' }
  }
  if (range === 'year') {
    const start = new Date(today.getFullYear(), 0, 1)
    return { start, end: new Date(today.getFullYear() + 1, 0, 1), prevStart: new Date(today.getFullYear() - 1, 0, 1), prevLabel: 'last year' }
  }
  return { start: null, end: null }
}

// Chart columns for the period: hours of today, days of the week or month,
// months of the year, and months (or years, past two years) for all time.
export const bucketsOf = (range, period, paid, now = new Date()) => {
  const out = []
  const push = (start, end, label, showLabel = true) =>
    out.push({ start, end, label, showLabel, now: now >= start && now < end })
  if (range === 'day') {
    for (let h = 0; h < 24; h++) {
      const start = new Date(period.start); start.setHours(h)
      const end = new Date(period.start); end.setHours(h + 1)
      push(start, end, `${h}:00`, h % 3 === 0)
    }
  } else if (range === 'week') {
    for (let i = 0; i < 7; i++) {
      const start = addDays(period.start, i)
      push(start, addDays(start, 1), start.toLocaleDateString([], { weekday: 'short' }))
    }
  } else if (range === 'month') {
    for (let start = new Date(period.start); start < period.end; start = addDays(start, 1)) {
      const day = start.getDate()
      push(start, addDays(start, 1), String(day), day === 1 || day % 5 === 0)
    }
  } else if (range === 'year') {
    for (let m = 0; m < 12; m++) {
      const y = period.start.getFullYear()
      push(new Date(y, m, 1), new Date(y, m + 1, 1), MONTHS[m])
    }
  } else {
    const first = paid.reduce((min, o) => Math.min(min, new Date(o.date).getTime() || Infinity), now.getTime())
    const from = new Date(first)
    const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth() + 1
    if (months > 24) {
      for (let y = from.getFullYear(); y <= now.getFullYear(); y++) push(new Date(y, 0, 1), new Date(y + 1, 0, 1), String(y))
    } else {
      for (let i = 0; i < Math.max(months, 6); i++) {
        const start = new Date(now.getFullYear(), now.getMonth() - Math.max(months, 6) + 1 + i, 1)
        const label = start.getMonth() === 0 || i === 0 ? `${MONTHS[start.getMonth()]} ${String(start.getFullYear()).slice(2)}` : MONTHS[start.getMonth()]
        push(start, new Date(start.getFullYear(), start.getMonth() + 1, 1), label)
      }
    }
  }
  return out
}

