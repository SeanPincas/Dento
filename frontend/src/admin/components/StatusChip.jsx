import React from 'react'
import { statusOf } from '../utils/orderStatus'

const StatusChip = ({ order }) => {
  const { label, color } = statusOf(order)
  return <span className='admin-chip' style={{ '--c': color }}><i aria-hidden='true' />{label}</span>
}

export default StatusChip
