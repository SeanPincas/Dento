import { createContext, useContext } from 'react'

// Shared by the admin pages: the admin token, notify(message, tone) for the
// corner notices, and checkAuth(response), which signs out on an expired token.
export const AdminContext = createContext(null)
export const useAdmin = () => useContext(AdminContext)
