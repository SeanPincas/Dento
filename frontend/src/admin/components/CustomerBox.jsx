import React from 'react'
import { MapPin, Phone } from 'lucide-react'
import { customerName } from '../utils/orders'

// Who the order goes to. Phone and address matter most to the kitchen and
// the rider, so they are the largest text here.
const CustomerBox = ({ address = {} }) => {
  const street = [address.street, address.city, address.province, address.zipcode].filter(Boolean).join(', ')
  return (
    <div className='admin-who'>
      <b>{customerName(address)}</b>
      <span className='admin-who-email'>{address.email || 'No email'}</span>
      {address.phone && <span className='admin-who-phone'><Phone size={16} aria-hidden='true' />{address.phone}</span>}
      {street && <span className='admin-who-address'><MapPin size={16} aria-hidden='true' />{street}</span>}
    </div>
  )
}

export default CustomerBox
