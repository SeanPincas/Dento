import React from 'react'

// Checkout conversion as a line: paid ÷ (paid + left at Stripe), per column.
// Columns with no checkouts are gaps rather than 0%. The line is a stretchy
// SVG (it fills whatever size its card is); dots and labels are HTML laid on
// top by percentage, so they stay round and crisp at any size.
const ConversionLine = ({ buckets }) => {
  const n = buckets.length
  const x = (i) => ((i + 0.5) / n) * 100
  const y = (rate) => (1 - rate) * 100
  const labelEvery = Math.ceil(n / 7)

  const runs = []
  let run = []
  buckets.forEach((b, i) => {
    if (b.rate === null) { if (run.length) runs.push(run); run = [] } else run.push(`${x(i)},${y(b.rate)}`)
  })
  if (run.length) runs.push(run)

  return (
    <div className='admin-line' role='img' aria-label='Checkout conversion over the period'>
      <div className='admin-line-plot'>
        {[1, 0.5, 0].map((r) => (
          <span key={r} className='admin-line-grid' style={{ top: `${y(r)}%` }}><em>{r * 100}%</em></span>
        ))}
        <svg viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
          {runs.map((points, i) => <polyline key={i} points={points.join(' ')} vectorEffect='non-scaling-stroke' />)}
        </svg>
        {buckets.map((b, i) => b.rate !== null && (
          <i
            key={b.start.getTime()}
            className={b.now ? 'is-now' : ''}
            style={{ left: `${x(i)}%`, top: `${y(b.rate)}%` }}
            title={`${b.label}: ${Math.round(b.rate * 100)}% paid (${b.count} of ${b.tried})`}
          />
        ))}
      </div>
      <div className='admin-line-x' aria-hidden='true'>
        {buckets.map((b, i) => i % labelEvery === 0 && (
          <span key={b.start.getTime()} style={{ left: `${x(i)}%` }}>{b.label}</span>
        ))}
      </div>
    </div>
  )
}

export default ConversionLine
