import React from 'react'
import { Loader2 } from 'lucide-react'
import Modal from '../../components/ui/Modal/Modal'

// A small slip for "are you sure?", in place of the browser's own box.
const ConfirmModal = ({ title, stamp = '確', children, confirmLabel, busyLabel = 'Working…', busy, danger = true, note = "This can't be undone.", onConfirm, onClose }) => (
  <Modal onClose={busy ? () => {} : onClose} label={title} position='center' className='admin-slipform is-confirm'>
    <span className='admin-sf-stamp' lang='ja' aria-hidden='true'>{stamp}</span>

    <header className='admin-sf-head'>
      <b>DENTO <span lang='ja'>伝票</span></b>
      <small>{title}</small>
    </header>

    <div className='admin-slip-rule' />
    <div className='admin-confirm-body'>{children}</div>
    <div className='admin-slip-rule' />

    <div className='admin-sf-actions'>
      <p>{note}</p>
      <button type='button' className='admin-sf-btn' onClick={onClose} disabled={busy}>Cancel</button>
      <button type='button' className={`admin-sf-btn ${danger ? 'is-danger' : 'is-dark'}`} onClick={onConfirm} disabled={busy} autoFocus>
        {busy ? <><Loader2 size={15} className='admin-spin' aria-hidden='true' /> {busyLabel}</> : confirmLabel}
      </button>
    </div>
  </Modal>
)

export default ConfirmModal
