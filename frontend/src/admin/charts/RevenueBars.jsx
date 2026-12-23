import React from 'react'
import { formatPrice } from '../../utils/format'

// Revenue per column (hour, day or month). The current column is brown; with
// many columns the amounts move into the hover text only.
const RevenueBars = ({ buckets }) => {
  const max = Math.max(1, ...buckets.map((b) => b.total))
  const dense = buckets.length > 12
  return (
    <div className={`admin-bars${dense ? ' is-dense' : ''}`}>
      {buckets.map((b) => (
        <div key={b.start.getTime()} className={`admin-bar${b.now ? ' is-today' : ''}`} title={`${b.label}: ${formatPrice(b.total)} · ${b.count} ${b.count === 1 ? 'order' : 'orders'}`}>
          {!dense && <small>{b.total ? formatPrice(b.total) : ''}</small>}
          <i style={{ height: `${b.total ? Math.max(4, (b.total / max) * 100) : 2}%` }} />
          <span>{b.showLabel ? b.label : ''}</span>
        </div>
      ))}
    </div>
  )
}

export default RevenueBars
