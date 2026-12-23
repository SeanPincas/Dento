import React from 'react'
import { STATUSES, STATUS_LABELS, orderNumber, stepOf } from '../utils/orders'

// Three-part switch: one tap sets Preparing, On the way or Delivered.
const StatusSwitch = ({ order, busy, onChange }) => {
  const step = stepOf(order.status)
  return (
    <div className='admin-switch' role='radiogroup' aria-label={`Status of ${orderNumber(order._id)}`} data-busy={busy || undefined}>
      {STATUSES.map((s, i) => (
        <button
          key={s}
          type='button'
          role='radio'
          aria-checked={i === step}
          className={i === step ? `is-on is-s${i}` : ''}
          disabled={busy}
          onClick={() => i !== step && onChange(order, s)}
        >
          {STATUS_LABELS[s]}
        </button>
      ))}
    </div>
  )
}

export default StatusSwitch
