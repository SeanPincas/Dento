import React from 'react'
import { imageUrl } from '../../services/api'

// Dishes with a bar for how many were ordered. tone='low' colours the bars
// for the Lowest dishes panel.
const TopDishes = ({ dishes, tone }) => {
  const max = Math.max(1, ...dishes.map((d) => d.qty))
  return (
    <ul className={`admin-top${tone === 'low' ? ' is-low' : ''}`}>
      {dishes.map((dish) => (
        <li key={dish.name} title={`${dish.name}: ${dish.qty} ordered`}>
          <img src={imageUrl(dish.image)} alt='' loading='lazy' />
          <span>{dish.name}</span>
          <i><em style={{ width: `${dish.qty ? Math.max(4, (dish.qty / max) * 100) : 0}%` }} /></i>
          <b>{dish.qty}</b>
        </li>
      ))}
    </ul>
  )
}

export default TopDishes
