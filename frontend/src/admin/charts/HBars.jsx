import React from 'react'

// Horizontal bars with a label and a value at the end.
const HBars = ({ rows, empty }) => (
  rows.length === 0 ? <p className='admin-empty'>{empty}</p> : (
    <ul className='admin-hbars'>
      {rows.map((r) => (
        <li key={r.name} title={r.title}>
          <span>{r.name}</span>
          <i><em style={{ width: `${Math.max(2, r.share)}%` }} /></i>
          <b>{r.value}</b>
        </li>
      ))}
    </ul>
  )
)

export default HBars
