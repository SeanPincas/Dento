// The most of one dish a single order from the chat can carry.
export const MAX_PICK = 20

// Adds (or, with a negative qty, takes away) dishes from a list of picks,
// keeping the order they were first picked in.
export const mergePicks = (list, changes) => {
  const next = new Map(list.map((row) => [row._id, row]))
  for (const change of changes) {
    const qty = Math.min(MAX_PICK, (next.get(change._id)?.qty ?? 0) + change.qty)
    if (qty > 0) next.set(change._id, { ...change, qty })
    else next.delete(change._id)
  }
  return [...next.values()]
}

// The order list as the chat draws it: what is already on the slip plus what
// has been picked, with "change" saying what the last message did to each.
export const orderRows = (cartItems, foods, picks, changes = new Map()) => {
  const picked = new Map(picks.map((row) => [row._id, row.qty]))
  const ids = new Set([...Object.keys(cartItems ?? {}).filter((id) => cartItems[id] > 0), ...picked.keys(), ...changes.keys()])

  return [...ids].flatMap((id) => {
    const dish = foods.find((food) => food._id === id) ?? picks.find((row) => row._id === id)
    if (!dish) return []
    const qty = (cartItems?.[id] ?? 0) + (picked.get(id) ?? 0)
    return [{ _id: id, name: dish.name, image: dish.image, price: dish.price, qty, picked: picked.get(id) ?? 0, change: changes.get(id) ?? 0 }]
  })
}
