import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useAdmin } from '../adminContext'
import { CANCELLED, STATUS_LABELS, orderNumber } from '../utils/orders'

// Loads every order (newest first) and changes an order's status, which
// moves the customer's delivery tracker.
export const useAdminOrders = () => {
  const { token, notify, checkAuth } = useAdmin()
  const [orders, setOrders] = useState(null)
  const [saving, setSaving] = useState(null)

  const load = useCallback(async () => {
    try {
      const r = await api.allOrders(token)
      if (!checkAuth(r)) return
      if (r.success) setOrders(r.data)
      else notify(r.message, 'error')
    } catch {
      notify('Could not load orders', 'error')
      setOrders((list) => list ?? [])
    }
  }, [token, checkAuth, notify])

  useEffect(() => { load() }, [load])

  const setStatus = async (order, status) => {
    setSaving(order._id)
    try {
      const r = await api.setOrderStatus(token, order._id, status)
      if (!checkAuth(r)) return
      if (r.success) {
        setOrders((list) => list.map((o) => (o._id === order._id ? { ...o, status } : o)))
        notify(`${orderNumber(order._id)}: ${status === CANCELLED ? 'cancelled' : STATUS_LABELS[status]}`)
      } else {
        notify(r.message, 'error')
      }
    } catch {
      notify('Could not update the order', 'error')
    } finally {
      setSaving(null)
    }
  }

  return { orders, load, setStatus, saving }
}
