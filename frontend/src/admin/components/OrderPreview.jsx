import React from 'react'
import { Printer } from 'lucide-react'
import { orderNumber } from '../utils/orders'
import OrderTicket from './OrderTicket'

// Desktop: the selected order's dish ticket beside the table. Sticks to the
// top while the table scrolls.
const OrderPreview = ({ order, onPrint }) => {
  if (!order) {
    return <aside className='admin-preview is-empty'><div className='admin-slip'><p>Pick an order to see its ticket.</p></div></aside>
  }
  return (
    <aside className='admin-preview' aria-label={`Ticket for ${orderNumber(order._id)}`}>
      {/* key: the slip replays its feed-in when another order is picked */}
      <div key={order._id} className='admin-preview-slip'>
        <OrderTicket order={order} />
        <button type='button' className='admin-slip-print' onClick={() => onPrint(order)}>
          <Printer size={16} aria-hidden='true' /> Print kitchen ticket
        </button>
      </div>
    </aside>
  )
}

export default OrderPreview
