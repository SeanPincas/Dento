import { useState } from 'react'

// A choice remembered in this browser (e.g. the Stats period). Falls back to
// the default when storage is blocked or holds a value that isn't allowed.
export const useStoredChoice = (key, allowed, fallback) => {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return allowed.includes(saved) ? saved : fallback
    } catch {
      return fallback
    }
  })
  const choose = (next) => {
    setValue(next)
    try { localStorage.setItem(key, next) } catch { /* private mode: just don't remember */ }
  }
  return [value, choose]
}
