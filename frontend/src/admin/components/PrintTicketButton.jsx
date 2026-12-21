import React from 'react'
import { Printer } from 'lucide-react'
import { orderNumber } from '../utils/orders'

const PrintTicketButton = ({ order, onPrint }) => (
  <button
    type='button'
    className='admin-print'
    onClick={() => onPrint(order)}
    title='Print kitchen ticket'
    aria-label={`Print kitchen ticket for ${orderNumber(order._id)}`}
  >
    <Printer size={17} aria-hidden='true' />
  </button>
)

export default PrintTicketButton
