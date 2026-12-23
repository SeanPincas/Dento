import React from 'react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { STATUSES, ago, customerName, orderNumber, stepOf } from '../utils/orders'
import PrintTicketButton from './PrintTicketButton'

const NEXT = ['Send out →', 'Delivered ✓']

// Paid orders not yet delivered, each with one button to move it on.
const WaitingOrders = ({ orders, saving, onStatus, onPrint }) => (
  <ul className='admin-queue'>
    {orders.map((o) => {
      const step = stepOf(o.status)
      return (
        <li key={o._id}>
          <i className={`admin-dot is-s${step}`} aria-hidden='true' />
          <b>{orderNumber(o._id)}</b>
          <span className='admin-thumbs' aria-hidden='true'>
            {o.items.slice(0, 3).map((item) => <img key={item._id ?? item.name} src={imageUrl(item.image)} alt='' loading='lazy' />)}
          </span>
          <span className='admin-queue-who'>{customerName(o.address)} · {formatPrice(o.amount)}</span>
          <span className='admin-muted'>{ago(o.date)}</span>
          <PrintTicketButton order={o} onPrint={onPrint} />
          <button type='button' className={`admin-next is-s${step}`} disabled={saving === o._id} onClick={() => onStatus(o, STATUSES[step + 1])}>
            {NEXT[step]}
          </button>
        </li>
      )
    })}
  </ul>
)

export default WaitingOrders
