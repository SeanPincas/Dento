import React from 'react'

// Regular customers: initial, name, and how often they've ordered lately.
const RegularsList = ({ customers }) => (
  <ul className='admin-regulars'>
    {customers.map((c) => (
      <li key={c.id}>
        <span className='admin-regulars-av' aria-hidden='true'>{c.name.charAt(0).toUpperCase()}</span>
        <span>{c.name}</span>
        <span className='admin-muted'>{c.week} this week</span>
        <b>{c.month} in 30 days</b>
      </li>
    ))}
  </ul>
)

export default RegularsList
