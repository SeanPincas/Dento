// Picks not yet confirmed, saved in this browser so a page refresh keeps them.
// They are tied to the sign-in that made them; picks made before signing in
// carry over to whoever signs in next.
const KEY = 'dento-picks'
const signIn = () => localStorage.getItem('token') ?? ''

export const loadPicks = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (!saved || (saved.owner && saved.owner !== signIn())) return []
    return saved.picks.filter((row) => row?._id && row.name && row.qty > 0)
  } catch {
    return [] // nothing saved, unreadable, or storage is blocked
  }
}

export const savePicks = (picks) => {
  try {
    if (picks.length) localStorage.setItem(KEY, JSON.stringify({ owner: signIn(), picks }))
    else localStorage.removeItem(KEY)
  } catch {
    // storage blocked or full: the picks still work until the page closes
  }
}
