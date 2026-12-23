import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { orderNumber } from '../utils/orders'
import OrderTicket from './OrderTicket'
import CustomerBox from './CustomerBox'
import OrderActions from './OrderActions'

const CLOSE_AFTER = 110 // px dragged down before the sheet closes

// Phones and tablets: the order slides up from the bottom over the dimmed
// list. Closes on Escape, a tap on the dim, or dragging the handle down.
const OrderSheet = ({ order, busy, onClose, onStatus, onPrint }) => {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const panelRef = useRef(null)
  const startY = useRef(null)
  const [drag, setDrag] = useState(0)

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') closeRef.current() }
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const onPointerDown = (e) => {
    startY.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (startY.current === null) return
    setDrag(Math.max(0, e.clientY - startY.current))
  }

  const onPointerUp = () => {
    if (startY.current === null) return
    startY.current = null
    if (drag > CLOSE_AFTER) closeRef.current()
    else setDrag(0)
  }

  return createPortal(
    <div className='admin-sheet' onMouseDown={(e) => { if (e.target === e.currentTarget) closeRef.current() }}>
      <div
        ref={panelRef}
        tabIndex={-1}
        className='admin-sheet-panel'
        role='dialog'
        aria-modal='true'
        aria-label={`Order ${orderNumber(order._id)}`}
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      >
        <button
          type='button'
          className='admin-sheet-grab'
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={onClose}
          aria-label='Close'
        >
          <i aria-hidden='true' />
        </button>

        <div className='admin-sheet-body'>
          <OrderTicket
            order={order}
            actions={<OrderActions order={order} busy={busy} onStatus={onStatus} onPrint={onPrint} />}
          />
          <CustomerBox address={order.address} />
        </div>
      </div>
    </div>,
    document.body
  )
}

export default OrderSheet
