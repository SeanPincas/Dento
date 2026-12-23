import React from 'react'
import { customerName, orderNumber, when } from '../utils/orders'
import { statusOf } from '../utils/orderStatus'
import { formatPrice } from '../../utils/format'
import DishThumb from './DishThumb'
import StatusChip from './StatusChip'

// Phones and tablets: one tappable line per order. Tapping it opens the
// bottom sheet with the dish ticket and the actions.
const OrderListItem = ({ order, open, onSelect }) => {
  const a = order.address ?? {}
  const number = orderNumber(order._id)

  return (
    <button
      type='button'
      className={`admin-li${open ? ' is-open' : ''}`}
      style={{ '--c': statusOf(order).color }}
      onClick={() => onSelect(order)}
      aria-haspopup='dialog'
      aria-label={`${number}, ${customerName(a)}, ${formatPrice(order.amount)}`}
    >
      <DishThumb items={order.items} />
      <span className='admin-li-main'>
        <span className='admin-li-top'><b>{number}</b><StatusChip order={order} /></span>
        <span className='admin-li-sub'>{customerName(a)}{a.phone ? ` · ${a.phone}` : ''}</span>
      </span>
      <span className='admin-li-side'>
        <b>{formatPrice(order.amount)}</b>
        <span>{when(order.date)}</span>
      </span>
    </button>
  )
}

export default OrderListItem
