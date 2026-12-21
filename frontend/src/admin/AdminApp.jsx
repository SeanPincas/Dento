import React, { useCallback, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import './admin.css'
import { assets } from '../assets/assets'
import { api } from '../services/api'
import AdminOrders from './AdminOrders'
import AdminDishes from './AdminDishes'
import AdminDashboard from './AdminDashboard'
import { AdminContext } from './adminContext'
import ConfirmModal from './components/ConfirmModal'

// The admin, at /admin on the same site. Loaded only when someone opens
// /admin (React.lazy in App.jsx), so customers never download it. Signing in
// uses the server's ADMIN_EMAIL and ADMIN_PASSWORD; the token lasts 12 hours.

const TOKEN_KEY = 'adminToken'


// Small notices in the corner (replaces the old admin's react-toastify).
const useNotices = () => {
  const [notices, setNotices] = useState([])
  const nextId = useRef(0)
  const notify = useCallback((message, tone = 'ok') => {
    const id = ++nextId.current
    setNotices((list) => [...list, { id, message, tone }])
    setTimeout(() => setNotices((list) => list.filter((n) => n.id !== id)), 3200)
  }, [])
  return [notices, notify]
}

const AdminLogin = ({ onSignedIn }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const r = await api.adminLogin(email, password)
      if (r.success) onSignedIn(r.token)
      else setError(r.message)
    } catch {
      setError('Could not reach the server.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className='admin-login'>
      <form className='admin-login-card' onSubmit={submit}>
        <img src={assets.logo} alt='Dento' className='admin-login-logo' />
        <h1>Kitchen admin <span lang='ja'>管理</span></h1>
        <p>Manage dishes and move orders along. Sign in with the admin email and password set on the server.</p>
        <label htmlFor='admin-email' className='visually-hidden'>Admin email</label>
        <input
          id='admin-email'
          type='email'
          autoComplete='username'
          placeholder='Admin email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />
        <label htmlFor='admin-password' className='visually-hidden'>Admin password</label>
        <input
          id='admin-password'
          type='password'
          autoComplete='current-password'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className='admin-login-error' role='alert'>{error}</p>}
        <button type='submit' className='admin-btn is-brown' disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to='/' className='admin-login-back'>← Back to the site</Link>
      </form>
    </div>
  )
}

const NAV = [
  ['stats', 'Stats', '統計'],
  ['orders', 'Orders', '注文'],
  ['dishes', 'Dishes', '献立'],
]

const AdminApp = () => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [notices, notify] = useNotices()
  const [leaving, setLeaving] = useState(false)

  const signIn = (newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
  }

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
  }, [])

  // Any admin call answered "sign in again" (expired token) signs out.
  const checkAuth = useCallback((response) => {
    if (response?.adminAuth === false) {
      signOut()
      notify(response.message, 'error')
      return false
    }
    return true
  }, [signOut, notify])

  if (!token) return <AdminLogin onSignedIn={signIn} />

  return (
    <AdminContext.Provider value={{ token, notify, checkAuth }}>
      <div className='admin'>
        <aside className='admin-side'>
          <Link to='/admin' className='admin-brand' title='Dento admin' aria-label='Dento admin'>
            <span lang='ja' aria-hidden='true'>伝</span>
          </Link>
          <nav className='admin-nav' aria-label='Admin'>
            {NAV.map(([path, label, jp]) => (
              <NavLink key={path} to={`/admin/${path}`} className={({ isActive }) => (isActive ? 'is-on' : '')}>
                <span lang='ja' aria-hidden='true'>{jp}</span>{label}
              </NavLink>
            ))}
          </nav>
          <div className='admin-side-foot'>
            <Link to='/'><span lang='ja' aria-hidden='true'>店</span>View site</Link>
            <button type='button' onClick={() => setLeaving(true)}><span lang='ja' aria-hidden='true'>退</span>Sign out</button>
          </div>
        </aside>

        <main className='admin-main'>
          <Routes>
            <Route index element={<Navigate to='stats' replace />} />
            <Route path='stats' element={<AdminDashboard />} />
            <Route path='dashboard' element={<Navigate to='/admin/stats' replace />} />
            <Route path='orders' element={<AdminOrders />} />
            <Route path='dishes' element={<AdminDishes />} />
            <Route path='add' element={<Navigate to='/admin/dishes' replace />} />
            <Route path='*' element={<Navigate to='stats' replace />} />
          </Routes>
        </main>

        {leaving && (
          <ConfirmModal
            title='Sign out'
            stamp='退'
            confirmLabel='Sign out'
            danger={false}
            note='You can sign back in any time.'
            onConfirm={signOut}
            onClose={() => setLeaving(false)}
          >
            <div>
              <b>Sign out of the kitchen admin?</b>
              <p>You will need the admin email and password to get back in. Orders and dishes are not affected.</p>
            </div>
          </ConfirmModal>
        )}

        <div className='admin-notices' aria-live='polite'>
          {notices.map((n) => <p key={n.id} className={`admin-notice is-${n.tone}`}>{n.message}</p>)}
        </div>
      </div>
    </AdminContext.Provider>
  )
}

export default AdminApp
