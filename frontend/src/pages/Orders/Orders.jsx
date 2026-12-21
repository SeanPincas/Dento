import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './Orders.css'
import { StoreActionsContext, StoreContext } from '../../context/StoreContext'
import { api, imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { prefersReducedMotion } from '../../utils/motion'
import { scrollToSection } from '../../utils/scrollTo'
import { useOpenSlip } from '../../hooks/useOpenSlip'

// The three delivery steps shown on every order card.
const STEPS = [
  { label: 'Preparing', icon: '🍳' },
  { label: 'On the way', icon: '🛵' },
  { label: 'Delivered', icon: '🏠' },
]

const TABS = [
  ['all', 'All'],
  ['active', 'In progress'],
  ['done', 'Delivered'],
]

// Order status text (set by the kitchen/admin) → step 0, 1 or 2.
// New orders are "Food Processing"; "Out for delivery" and "Delivered" follow.
// "Cancelled" (set by the admin) is not a step; see isCancelled.
const isCancelled = (status = '') => status.toLowerCase().startsWith('cancel')
const stepOf = (status = '') => {
  const s = status.toLowerCase()
  if (s.includes('out for') || s.includes('on the way')) return 1
  if (s.includes('deliver')) return 2
  return 0
}

// A short, readable order number from the database id.
const orderNumber = (id) => `D-${String(id).slice(-6).toUpperCase()}`

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const today = new Date()
  if (date.toDateString() === today.toDateString()) return `Today, ${time}`
  return `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`
}

// Kitchen → rider → home, with the current step glowing.
const Tracker = ({ step }) => (
  <ol className='order-track' aria-label={`Status: ${STEPS[step].label}`}>
    {STEPS.map((s, i) => (
      <React.Fragment key={s.label}>
        {i > 0 && <li className={`order-track-bar${i <= step ? ' is-done' : ''}`} aria-hidden='true' />}
        <li className={`order-track-step${i < step ? ' is-done' : i === step ? ' is-current' : ''}`}>
          <span className='order-track-icon' aria-hidden='true'>{i < step ? '✓' : s.icon}</span>
          <span>{s.label}</span>
        </li>
      </React.Fragment>
    ))}
  </ol>
)

const Orders = () => {
  const { token, cartItems, food_list } = useContext(StoreContext)
  const { setItemQuantity } = useContext(StoreActionsContext)
  const openSlip = useOpenSlip()
  const location = useLocation()
  const navigate = useNavigate()

  const [orders, setOrders] = useState(null) // null while loading
  const [tab, setTab] = useState('all')
  const [highlightId, setHighlightId] = useState(null)
  // Set only when arriving from Stripe (/verify passes the paid order's id).
  // Kept in state, then removed from the history entry, so a refresh or
  // opening My Orders from the menu doesn't show the hero again.
  const [paidOrderId] = useState(() => location.state?.paidOrderId ?? null)

  useEffect(() => {
    if (location.state?.paidOrderId) navigate(location.pathname, { replace: true, state: null })
  }, [])

  const loadOrders = () => {
    if (!token) return
    api.userOrders(token)
      .then((response) => setOrders(response.data ?? []))
      .catch(() => setOrders([]))
  }

  useEffect(loadOrders, [token])

  const counts = useMemo(() => {
    const list = orders ?? []
    const done = list.filter((o) => stepOf(o.status) === 2).length
    const cancelled = list.filter((o) => isCancelled(o.status)).length
    return { all: list.length, active: list.length - done - cancelled, done }
  }, [orders])

  const shown = (orders ?? []).filter((o) => {
    const step = stepOf(o.status)
    if (tab === 'all') return true
    if (isCancelled(o.status)) return false
    return tab === 'done' ? step === 2 : step < 2
  })

  const paidOrder = paidOrderId && orders?.find((o) => o._id === paidOrderId)

  // Hero "Track this order": scroll to its card and make it pulse.
  const trackOrder = (id) => {
    setTab('all')
    setHighlightId(id)
    requestAnimationFrame(() => {
      document.getElementById(`order-${id}`)?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      })
    })
    setTimeout(() => setHighlightId((current) => (current === id ? null : current)), 2400)
  }

  const orderMore = () => {
    navigate('/')
    scrollToSection('explore-menu')
  }

  // Put the same dishes (still on the menu) back on the slip, then show it.
  const orderAgain = async (order) => {
    for (const item of order.items) {
      if (!food_list.some((dish) => dish._id === item._id)) continue
      await setItemQuantity(item._id, (cartItems?.[item._id] ?? 0) + item.quantity)
    }
    openSlip()
  }

  return (
    <div className='orders-page'>
      {/* Payment successful (design A): only right after paying on Stripe. */}
      {paidOrderId && (
        <section className='orders-paid' aria-live='polite'>
          <span className='orders-paid-seal' aria-hidden='true'>
            支払<br />済<small>PAID</small>
          </span>
          <div className='orders-paid-text'>
            <h1>Payment successful</h1>
            <p>
              {paidOrder ? (
                <>Order <b>{orderNumber(paidOrder._id)}</b> · {formatPrice(paidOrder.amount)} paid · </>
              ) : null}
              ありがとうございます. The kitchen is preparing it now.
            </p>
          </div>
          <div className='orders-paid-actions'>
            {paidOrder && <button type='button' className='orders-btn is-light' onClick={() => trackOrder(paidOrder._id)}>Track this order</button>}
            <button type='button' className='orders-btn is-brown' onClick={orderMore}>Order more</button>
          </div>
        </section>
      )}

      {/* Orders list (design B): tracker cards with filters. */}
      <div className='orders-head'>
        <h2>My Orders <span lang='ja'>注文履歴</span></h2>
        {orders?.length > 0 && (
          <div className='orders-tabs' role='tablist'>
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type='button'
                role='tab'
                aria-selected={tab === id}
                className={tab === id ? 'is-on' : ''}
                onClick={() => setTab(id)}
              >
                {label} <span>{counts[id]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {orders === null ? (
        <p className='orders-empty'>Loading your orders…</p>
      ) : orders.length === 0 ? (
        <div className='orders-empty'>
          <p>No orders yet. Your first one will show up here, with its delivery tracker.</p>
          <button type='button' className='orders-btn is-brown' onClick={orderMore}>Browse the menu</button>
        </div>
      ) : shown.length === 0 ? (
        <p className='orders-empty'>{tab === 'done' ? 'No delivered orders yet.' : 'Nothing in progress right now.'}</p>
      ) : (
        <div className='orders-list'>
          {shown.map((order) => {
            const step = stepOf(order.status)
            const cancelled = isCancelled(order.status)
            const dishes = order.items.reduce((n, item) => n + item.quantity, 0)
            return (
              <article
                key={order._id}
                id={`order-${order._id}`}
                className={`order-card${order._id === paidOrderId ? ' is-new' : ''}${order._id === highlightId ? ' is-highlight' : ''}`}
              >
                <div className={`order-photos count-${Math.min(order.items.length, 4)}`} aria-hidden='true'>
                  {order.items.slice(0, 4).map((item) => (
                    <img key={item._id ?? item.name} src={imageUrl(item.image)} alt='' loading='lazy' decoding='async' />
                  ))}
                </div>

                <div className='order-main'>
                  <p className='order-meta'>Order {orderNumber(order._id)} · {formatDate(order.date)}</p>
                  <h3 className='order-dishes'>{order.items.map((item) => `${item.name} ×${item.quantity}`).join(', ')}</h3>
                  {cancelled
                    ? <p className='order-cancelled' role='status'>Cancelled by the restaurant. Sorry about that!</p>
                    : <Tracker step={step} />}
                </div>

                <div className='order-side'>
                  <p className='order-meta'>{dishes} {dishes === 1 ? 'dish' : 'dishes'} · {order.payment ? 'paid' : 'unpaid'}</p>
                  <b className='order-total'>{formatPrice(order.amount)}</b>
                  {step < 2 && !cancelled ? (
                    <button type='button' className='orders-btn is-brown' onClick={loadOrders}>Refresh status</button>
                  ) : (
                    <button type='button' className='orders-btn is-ghost' onClick={() => orderAgain(order)}>Order again</button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Orders
