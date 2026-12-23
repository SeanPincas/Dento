import { useContext } from 'react'
import { StoreContext, StoreActionsContext } from '../../context/StoreContext'
import { api } from '../../services/api'
import { MAX_ITEM_QUANTITY } from '../../config'
import { orderRows } from './slipLines'

// Puts a confirmed order on the slip. Adding is the only thing the chat does to
// the cart. With the server assistant on it goes through
// /api/assistant/confirm, which checks it again; with it off, the ordinary cart
// actions do the same job.
export const useCartProposals = ({ server }) => {
  const { token, cartItems, food_list } = useContext(StoreContext)
  const { setItemQuantity, reloadCart } = useContext(StoreActionsContext)

  const save = async (items) => {
    if (server) {
      const reply = await api.assistantConfirm(token, items.map((item) => ({ foodId: item._id, qty: item.qty })))
      if (!reply?.success) throw new Error(reply?.message)
      await reloadCart()
      return
    }
    // One at a time: the cart is saved as a whole, so parallel writes collide.
    for (const { _id, qty } of items) {
      await setItemQuantity(_id, Math.min(MAX_ITEM_QUANTITY, (cartItems[_id] ?? 0) + qty))
    }
  }

  // Returns the whole slip as it reads once the items are on it.
  return async (items) => {
    const slip = orderRows(cartItems, food_list, items)
    if (items.length) await save(items)
    return slip
  }
}
