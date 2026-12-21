import React, { useMemo } from 'react'
import Modal from '../../components/ui/Modal/Modal'
import { Printer } from 'lucide-react'
import { ticketOf } from '../utils/ticket'
import KitchenTicket from './KitchenTicket'

// Demo of a kitchen printer: the ticket feeds out of a small receipt printer.
// "Print" uses the browser's print dialog with only the 80 mm ticket on the
// page (see the print styles in admin.css); no real printer is connected.
const PrintTicketModal = ({ order, onClose }) => {
  const ticket = useMemo(() => ticketOf(order), [order])
  return (
    <Modal onClose={onClose} label={`Kitchen ticket ${ticket.number}`} position='center' className='admin-modal kot-modal'>
      <header className='admin-modal-head'>
        <div>
          <h2>Kitchen ticket <span lang='ja'>伝票</span></h2>
          <p>Demo printer: tear it off and hand it to the kitchen.</p>
        </div>
        <button type='button' className='admin-modal-close' onClick={onClose} aria-label='Close'>×</button>
      </header>

      <div className='kot-printer' aria-hidden='true'><i /><span>DENTO KP-80</span></div>
      <div className='kot-feed'>
        <KitchenTicket ticket={ticket} />
      </div>

      <div className='admin-modal-actions'>
        <button type='button' className='admin-btn is-ghost' onClick={onClose}>Done</button>
        <button type='button' className='admin-btn is-brown' onClick={() => window.print()}>
          <Printer size={17} aria-hidden='true' /> Print
        </button>
      </div>
    </Modal>
  )
}

export default PrintTicketModal
