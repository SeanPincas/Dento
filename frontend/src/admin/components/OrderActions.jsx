import React, { useState } from 'react'
import { X } from 'lucide-react'
import { formatPrice } from '../../utils/format'
import { CANCELLED, STATUSES, customerName, isCancelled, orderNumber } from '../utils/orders'
import PrintTicketButton from './PrintTicketButton'
import StatusSwitch from './StatusSwitch'
import ConfirmModal from './ConfirmModal'

// Print, the status switch and cancel (or restore). Shared by the desktop
// table row and the bottom sheet.
const OrderActions = ({ order, busy, onStatus, onPrint, withPrint = true }) => {
  const number = orderNumber(order._id)
  const [asking, setAsking] = useState(false)

  const cancel = () => {
    setAsking(false)
    onStatus(order, CANCELLED)
  }

  if (isCancelled(order)) {
    return (
      <div className='admin-acts'>
        {withPrint && <PrintTicketButton order={order} onPrint={onPrint} />}
        <span className='admin-badge is-unpaid'>Cancelled</span>
        <button type='button' className='admin-or-restore' disabled={busy} onClick={() => onStatus(order, STATUSES[0])}>Restore</button>
      </div>
    )
  }

  return (
    <div className='admin-acts'>
      {withPrint && <PrintTicketButton order={order} onPrint={onPrint} />}
      {order.payment
        ? <StatusSwitch order={order} busy={busy} onChange={onStatus} />
        : <span className='admin-badge is-unpaid'>Unpaid</span>}
      <button type='button' className='admin-or-cancel' disabled={busy} onClick={() => setAsking(true)} title='Cancel order' aria-label={`Cancel ${number}`}>
        <X size={16} aria-hidden='true' />
      </button>

      {asking && (
        <ConfirmModal
          title='Cancel order'
          stamp='取消'
          confirmLabel='Cancel the order'
          busyLabel='Cancelling…'
          busy={busy}
          onConfirm={cancel}
          onClose={() => setAsking(false)}
        >
          <div>
            <b>{number}</b>
            <span>{customerName(order.address)} · {formatPrice(order.amount)}</span>
            <p>The customer sees it as cancelled and it drops out of the kitchen list. Demo: no refund is made in Stripe. You can restore it afterwards.</p>
          </div>
        </ConfirmModal>
      )}
    </div>
  )
}

export default OrderActions
