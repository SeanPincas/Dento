import { useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { StoreContext, StoreActionsContext } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'
import { mergePicks } from './slipLines'
import { loadPicks, savePicks } from './pickStorage'

// The order being put together in the chat: everything tapped or asked for,
// kept here until Confirm order. That puts it on the slip and opens payment;
// from then on the chat only ever adds. The kitchen gets it once it is paid.
export const usePicks = ({ commit, setTurns, onConfirmed }) => {
  const { token, cartItems } = useContext(StoreContext)
  const { setShowLogin } = useContext(StoreActionsContext)
  const navigate = useNavigate()
  const [all, setAll] = useState(loadPicks)
  // Read by replies that arrive after more has been tapped.
  const latest = useRef(all)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const put = (list) => {
    latest.current = list
    setAll(list)
    savePicks(list)
    setError('')
  }

  // Keeps the order things were first picked in.
  const pick = (dish, step) => put(mergePicks(latest.current, [{ ...dish, qty: step }]))

  // Carries out what a message asked for. Only what is not yet confirmed can
  // come out. Says what changed and what could not.
  const apply = (proposals) => {
    let list = latest.current
    const changes = new Map()
    const taken = []
    const confirmed = []
    for (const { action, items, all: everything } of proposals) {
      const wanted = everything ? list.map((row) => ({ ...row, whole: true })) : items
      for (const { whole, to, ...item } of wanted) {
        const held = list.find((row) => row._id === item._id)?.qty ?? 0
        const kept = cartItems?.[item._id] ?? 0
        let step = item.qty
        if (action === 'remove') {
          const asked = to !== undefined ? Math.max(0, held + kept - to) : whole ? held : item.qty
          step = -Math.min(held, asked)
          if (step) taken.push({ ...item, qty: -step })
          if (kept > 0 && (whole || asked > held)) confirmed.push(item)
        }
        list = mergePicks(list, [{ ...item, qty: step }])
        const change = (list.find((row) => row._id === item._id)?.qty ?? 0) - held
        if (change) changes.set(item._id, (changes.get(item._id) ?? 0) + change)
      }
      if (everything) confirmed.push(...Object.keys(cartItems ?? {}).filter((id) => cartItems[id] > 0).map((id) => ({ _id: id })))
    }
    put(list)
    return { list, changes, taken, confirmed }
  }

  const clear = () => put([])

  // Signing out drops the picks with the rest of that account's order.
  const wasSignedIn = useRef(false)
  useEffect(() => {
    if (token) wasSignedIn.current = true
    else if (wasSignedIn.current) {
      wasSignedIn.current = false
      clear()
    }
  }, [token]) // eslint-disable-line react-hooks/exhaustive-deps

  const confirm = async () => {
    if (busy) return
    if (!token) {
      setError('Sign in first, then tap Confirm order again.')
      setShowLogin(true)
      return
    }
    setBusy(true)
    setError('')
    try {
      const slip = await commit(all)
      const total = slip.reduce((sum, row) => sum + row.price * row.qty, 0)
      const lines = slip.map((row) => `- ${row.qty}x ${row.name} (${formatPrice(row.price * row.qty)})`)
      setTurns((list) => [
        ...list,
        { from: 'me', text: 'Confirm order' },
        { from: 'bot', text: `Order confirmed. Here it is:\n${lines.join('\n')}\nTotal ${formatPrice(total)} before delivery. Pay on the next page and it goes to the kitchen.` },
      ])
      clear()
      onConfirmed()
      navigate('/order')
    } catch (failure) {
      setError(failure.message || 'That did not go through. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return { all, busy, error, pick, apply, clear, confirm }
}
