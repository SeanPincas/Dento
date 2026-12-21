import React from 'react'
import { MapPin, Phone } from 'lucide-react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { ago, customerName, isCancelled, orderNumber, when } from '../utils/orders'
import { statusOf } from '../utils/orderStatus'
import PrintTicketButton from './PrintTicketButton'
import OrderActions from './OrderActions'

// Desktop only: one order as a table row. Clicking it shows its dish ticket
// in the preview panel beside the table. Phones and tablets use
// OrderListItem with a bottom sheet instead.
const OrderRow = ({ order, selected, busy, onSelect, onStatus, onPrint }) => {
  const a = order.address ?? {}
  const number = orderNumber(order._id)
  const cancelled = isCancelled(order)
  const address = [a.street, a.city, a.province, a.zipcode].filter(Boolean).join(', ')

  // A click anywhere selects the row, except on its own buttons or while
  // selecting text (e.g. copying a phone number).
  const onRowClick = (e) => {
    if (e.target.closest('button, a, input, select, label')) return
    if (window.getSelection?.().toString()) return
    onSelect(order)
  }

  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    onSelect(order)
  }

  return (
    <article
      className={`admin-or${selected ? ' is-selected' : ''}${cancelled ? ' is-cancelled' : ''}`}
      style={{ '--c': statusOf(order).color }}
      onClick={onRowClick}
      onKeyDown={onKeyDown}
      tabIndex={0}
      aria-current={selected || undefined}
      aria-label={`${number}, ${customerName(a)}, ${formatPrice(order.amount)}`}
    >
      <div className='admin-or-order'>
        <b>{number}</b>
        <span title={ago(order.date)}>{when(order.date)}</span>
        <span className='admin-thumbs' aria-hidden='true'>
          {order.items.slice(0, 4).map((item) => <img key={item._id ?? item.name} src={imageUrl(item.image)} alt='' loading='lazy' />)}
        </span>
      </div>

      <div className='admin-or-customer'>
        <b>{customerName(a)}</b>
        <span className='admin-or-email'>{a.email || 'No email'}</span>
      </div>

      <div className='admin-or-contact'>
        {a.phone && <span className='admin-or-phone'><Phone size={15} aria-hidden='true' />{a.phone}</span>}
        {address && <span className='admin-or-address'><MapPin size={15} aria-hidden='true' />{address}</span>}
      </div>

      <b className='admin-or-total'>{formatPrice(order.amount)}</b>

      <div className='admin-or-print'>
        <PrintTicketButton order={order} onPrint={onPrint} />
      </div>

      <div className='admin-or-status'>
        <OrderActions order={order} busy={busy} onStatus={onStatus} withPrint={false} />
      </div>
    </article>
  )
}

export default OrderRow
