import React, { useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileMenu.css'
import { StoreContext } from '../../context/StoreContext'
import { api } from '../../services/api'
import { LogOut, ReceiptText } from 'lucide-react'

// Order statuses that still count as "in progress" (see pages/Orders).
const isInProgress = (status = '') => !/cancel/i.test(status) && (!/deliver/i.test(status) || /out for/i.test(status))

// Profile menu in the navbar (design 4, green glass): a gold avatar that
// opens on click or tap (not only hover, so it works on touch screens),
// closes on a click outside or Esc. Shows who is signed in, My orders with
// the number still in progress, and Log out (End guest session for guests).
const ProfileMenu = () => {
  const { token, isGuest, signOut } = useContext(StoreContext)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState(null)
  const [inProgress, setInProgress] = useState(0)
  const rootRef = useRef(null)

  // Who is signed in (name for the avatar and header).
  useEffect(() => {
    if (!token) return
    api.profile(token).then((r) => { if (r.success) setProfile(r.data) }).catch(() => {})
  }, [token])

  // Fresh count of orders still on their way, each time the menu opens.
  useEffect(() => {
    if (!open || !token) return
    api.userOrders(token)
      .then((r) => setInProgress((r.data ?? []).filter((o) => o.payment && isInProgress(o.status)).length))
      .catch(() => {})
  }, [open, token])

  // Close on a click outside or Esc.
  useEffect(() => {
    if (!open) return
    const onPointer = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const guest = profile?.isGuest ?? isGuest
  const name = guest ? 'Guest' : (profile?.name || 'Your account')
  const initial = guest ? '客' : (profile?.name?.trim()?.[0]?.toUpperCase() || '会')

  const go = (path) => {
    setOpen(false)
    navigate(path)
  }

  const logout = () => {
    setOpen(false)
    signOut()
    navigate('/')
  }

  return (
    <div className='profile-menu' ref={rootRef}>
      <button
        type='button'
        className={`profile-menu-avatar${open ? ' is-open' : ''}`}
        aria-haspopup='menu'
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((o) => !o)}
      >
        {initial}
      </button>

      {open && (
        <div className='profile-menu-panel' role='menu'>
          <div className='profile-menu-head'>
            <span className='profile-menu-avatar is-static' aria-hidden='true'>{initial}</span>
            <span>
              <b>{name}</b>
              <small>{guest ? 'Temporary session · deleted after 3 days' : (profile?.email || 'Signed in')}</small>
            </span>
          </div>
          <button type='button' role='menuitem' className='profile-menu-item' onClick={() => go('/orders')}>
            <ReceiptText size={19} />
            <span>My orders</span>
            {inProgress > 0 && <span className='profile-menu-count' aria-label={`${inProgress} in progress`}>{inProgress}</span>}
          </button>
          <button type='button' role='menuitem' className='profile-menu-item is-out' onClick={logout}>
            <LogOut size={19} />
            <span>{guest ? 'End guest session' : 'Log out'}</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default ProfileMenu
