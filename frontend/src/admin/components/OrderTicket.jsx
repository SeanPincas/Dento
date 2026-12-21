import React from 'react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { customerName, orderNumber, when } from '../utils/orders'
import { statusOf } from '../utils/orderStatus'
import { dishCount, lineTotal, moneyOf } from '../utils/orderView'

// The order as a dish ticket (伝票): a thermal slip with a hanko status
// stamp, one dish per line and the money below. Used by the preview panel on
// desktop and by the bottom sheet on phones and tablets, which passes
// `actions` to sit under the ticket head, within thumb reach.
const OrderTicket = ({ order, actions }) => {
  const { stamp, color } = statusOf(order)
  const money = moneyOf(order)
  const count = dishCount(order)

  return (
    <div className='admin-slip'>
      <header className='admin-slip-head'>
        <b>DENTO <span lang='ja'>伝票</span></b>
        <small>DISH TICKET</small>
      </header>

      {actions && <><div className='admin-slip-rule' /><div className='admin-slip-actions'>{actions}</div></>}

      <div className='admin-slip-rule' />
      <div className='admin-slip-meta'>
        <div>
          <b className='admin-slip-no'>{orderNumber(order._id)}</b>
          <span>{when(order.date)}</span>
          <span>{customerName(order.address)}</span>
        </div>
        <span className='admin-slip-stamp' lang='ja' style={{ '--c': color }}>{stamp}</span>
      </div>

      <div className='admin-slip-rule' />
      <p className='admin-slip-label'>{count} {count === 1 ? 'dish' : 'dishes'}</p>
      <ul className='admin-slip-items'>
        {order.items.map((item) => (
          <li key={item._id ?? item.name}>
            <img src={imageUrl(item.image)} alt='' loading='lazy' />
            <b className='admin-slip-qty'>{item.quantity}×</b>
            <span>{item.name}{item.category && <small>{item.category}</small>}</span>
            <em>{formatPrice(lineTotal(item))}</em>
          </li>
        ))}
      </ul>

      <div className='admin-slip-rule' />
      <dl className='admin-slip-money'>
        <div><dt>Dishes</dt><dd>{formatPrice(money.subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>{formatPrice(money.delivery)}</dd></div>
        <div className='is-total'><dt>TOTAL</dt><dd>{formatPrice(money.total)}</dd></div>
      </dl>
    </div>
  )
}

export default OrderTicket
