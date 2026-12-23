import React from 'react'

// Shown until the menu arrives, so visitors don't think there are no dishes.
const MenuLoading = () => (
  <div role='status'>
    <div className='menu-loading-note'>
      <img src='/scroll/maki-knob.webp' alt='' />
      <p>Loading dishes…</p>
      <small>The kitchen can take up to a minute to wake up.</small>
    </div>
    <div className='food-display-list' aria-hidden='true'>
      {Array.from({ length: 8 }, (_, i) => <div key={i} className='menu-loading-card' />)}
    </div>
  </div>
)

export default MenuLoading
