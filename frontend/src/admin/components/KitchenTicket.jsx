import React from 'react'

// A kitchen order ticket as an 80 mm thermal slip: big quantities and dish
// names for the cooks, a torn edge at the bottom. Also what gets printed.
const KitchenTicket = ({ ticket }) => (
  <div className='kot' aria-label={`Kitchen ticket ${ticket.number}`}>
    <div className='kot-head'>
      <b>DENTO <span lang='ja'>伝</span></b>
      <small>KITCHEN ORDER TICKET</small>
    </div>
    <div className='kot-rule' />
    <div className='kot-meta'>
      <b className='kot-no'>{ticket.number}</b>
      <span className='kot-type'>DELIVERY</span>
    </div>
    <div className='kot-meta'>
      <span>Placed {ticket.placed}</span>
      <span>{ticket.paid ? 'PAID' : 'UNPAID'}</span>
    </div>
    <div className='kot-rule' />
    <ul className='kot-items'>
      {ticket.items.map((item) => (
        <li key={item.key}>
          <b>{item.qty}×</b>
          <span>{item.name}{item.category && <small>{item.category}</small>}</span>
        </li>
      ))}
    </ul>
    <div className='kot-rule' />
    <div className='kot-meta'>
      <span>{ticket.count} {ticket.count === 1 ? 'item' : 'items'}</span>
      <span>{ticket.customer}</span>
    </div>
    {ticket.area && <div className='kot-meta'><span>To: {ticket.area}</span></div>}
    <div className='kot-rule' />
    <p className='kot-foot'>Printed {ticket.printed} · demo ticket</p>
  </div>
)

export default KitchenTicket
