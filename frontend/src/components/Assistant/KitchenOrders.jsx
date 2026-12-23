import React from 'react'
import { formatPrice } from '../../utils/format'
import { formatOrderDate, isCancelled, orderNumber, stepOf } from '../../utils/orders'

const LABELS = ['Preparing', 'On the way', 'Delivered']

// Paid orders and where each one is, as they stood when asked.
const KitchenOrders = ({ orders }) => (
  <>
    {orders.map((order) => {
      const cancelled = isCancelled(order.status)
      const step = stepOf(order.status)
      return (
        <div key={order._id} className='asst-prop'>
          <p className='asst-order-h'>
            <b>Order {orderNumber(order._id)}</b>
            <span className={`asst-badge is-${cancelled ? 'off' : step}`}>{cancelled ? 'Cancelled' : LABELS[step]}</span>
          </p>
          <ul>
            {order.items.map((item) => (
              <li key={item._id ?? item.name}>
                <span>{item.quantity}x {item.name}</span>
              </li>
            ))}
          </ul>
          <p className='asst-prop-total'>{formatOrderDate(order.date)} · paid<b>{formatPrice(order.amount)}</b></p>
        </div>
      )
    })}
  </>
)

export default KitchenOrders
