import React from 'react'

// A white card with a small uppercase title, an optional big figure on the
// right of the title, and an optional one-line note under it.
const Panel = ({ title, jp, figure, note, action, className = '', children }) => (
  <div className={`admin-panel ${className}`.trim()}>
    <div className='admin-panel-head'>
      <h2>{title}{jp && <span lang='ja' className='admin-panel-jp'>{jp}</span>}</h2>
      {figure !== undefined && <b className='admin-panel-figure'>{figure}</b>}
      {action}
    </div>
    {note && <p className='admin-panel-note'>{note}</p>}
    {children}
  </div>
)

export default Panel
