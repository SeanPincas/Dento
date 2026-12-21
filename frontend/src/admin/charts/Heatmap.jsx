import React from 'react'
import { WEEKDAYS } from '../utils/period'

// Paid orders by weekday (rows) and hour (columns), one green, light to dark.
export const HEAT_STEPS = ['#f2ebe0', '#d7e3cc', '#a9c79a', '#6f9f60', '#36712b', '#033500']
const heatColor = (n, max) => (n === 0 || max === 0 ? HEAT_STEPS[0] : HEAT_STEPS[Math.min(5, Math.ceil((n / max) * 5))])

const Heatmap = ({ heat, max }) => (
  <div className='admin-heat' role='img' aria-label='Paid orders by weekday and hour'>
    <span />
    {Array.from({ length: 24 }, (_, h) => <span key={h} className='admin-heat-hour'>{h % 6 === 0 ? `${h}:00` : ''}</span>)}
    {heat.map((row, d) => (
      <React.Fragment key={d}>
        <span className='admin-heat-day'>{WEEKDAYS[d]}</span>
        {row.map((n, h) => (
          <i key={h} style={{ background: heatColor(n, max) }} title={`${WEEKDAYS[d]} ${h}:00–${h + 1}:00: ${n} ${n === 1 ? 'order' : 'orders'}`} />
        ))}
      </React.Fragment>
    ))}
  </div>
)

export const HeatKey = () => (
  <div className='admin-heat-key' aria-hidden='true'>
    Fewer {HEAT_STEPS.map((c) => <i key={c} style={{ background: c }} />)} More orders
  </div>
)

export default Heatmap
