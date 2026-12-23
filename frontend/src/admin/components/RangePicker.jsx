import React from 'react'

// Segmented period picker (Today, This week, …).
const RangePicker = ({ ranges, value, onChange }) => (
  <div className='admin-range' role='tablist' aria-label='Period'>
    {ranges.map(([id, label]) => (
      <button key={id} type='button' role='tab' aria-selected={value === id} className={value === id ? 'is-on' : ''} onClick={() => onChange(id)}>
        {label}
      </button>
    ))}
  </div>
)

export default RangePicker
