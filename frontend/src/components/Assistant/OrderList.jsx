import React from 'react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'

// Picked in the chat, or already on the slip.
const whereIs = ({ qty, picked }) => {
  if (!picked) return 'on your slip'
  return picked < qty ? `${qty - picked} on your slip · ${picked} to confirm` : 'to confirm'
}

// The order as it stands after a message, for reading only. Confirm order, at
// the bottom of the panel, is the one button that acts on it.
const OrderList = ({ rows }) => (
  <div className='asst-prop'>
    <p className='asst-prop-h'>Order List</p>
    <ul>
      {rows.map((row) => (
        <li key={row._id} className={row.change > 0 ? 'is-new' : row.change < 0 ? 'is-gone' : undefined}>
          <img src={imageUrl(row.image)} alt='' loading='lazy' />
          <span>
            {row.qty ? row.name : <s>{row.name}</s>}
            {row.change !== 0 && <em>{row.change > 0 ? `+${row.change} new` : row.qty ? `${row.change}` : 'removed'}</em>}
            {row.qty > 0 && <small>{whereIs(row)}</small>}
          </span>
          <i className='asst-qty'>{row.qty}x</i>
          <b className='asst-price'>{formatPrice(row.price * row.qty)}</b>
        </li>
      ))}
    </ul>
    <p className='asst-prop-total'>Order total<b>{formatPrice(rows.reduce((total, row) => total + row.price * row.qty, 0))}</b></p>
  </div>
)

export default OrderList
