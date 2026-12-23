import React from 'react'

const StatTiles = ({ tiles, loading }) => (
  <div className='admin-stats'>
    {tiles.map((t) => (
      <div key={t.label} className={`admin-stat${t.dark ? ' is-dark' : ''}${t.red ? ' is-red' : ''}`}>
        <small>{t.label}</small>
        <b>{loading ? '…' : t.value}</b>
        <span>{t.note}</span>
      </div>
    ))}
  </div>
)

export default StatTiles
