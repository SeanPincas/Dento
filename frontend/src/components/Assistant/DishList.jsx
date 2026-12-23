import React from 'react'
import { Minus, Plus } from 'lucide-react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'

// Every dish in a category, each with its own Add button. What is tapped goes
// into the order list; nothing reaches the slip until Confirm order.
const DishList = ({ dishes, picks, onPick, disabled }) => {
  return (
    <div className='asst-list'>
      <ul>
        {dishes.map((dish) => {
          const qty = picks.find((row) => row._id === dish._id)?.qty ?? 0
          return (
            <li key={dish._id}>
              <img src={imageUrl(dish.image)} alt='' loading='lazy' />
              <span>
                <b>{dish.name}</b>
                <small>{formatPrice(dish.price)}{dish.note ? ` · ${dish.note}` : dish.rating ? ` · ★ ${dish.rating}/5` : ''}</small>
              </span>
              {qty ? (
                <span className='asst-step'>
                  <button type='button' disabled={disabled} onClick={() => onPick(dish, -1)} aria-label={`One less ${dish.name}`}><Minus size={14} aria-hidden='true' /></button>
                  <i aria-live='polite'>{qty}</i>
                  <button type='button' disabled={disabled} onClick={() => onPick(dish, 1)} aria-label={`One more ${dish.name}`}><Plus size={14} aria-hidden='true' /></button>
                </span>
              ) : (
                <button type='button' className='asst-list-add' disabled={disabled} onClick={() => onPick(dish, 1)} aria-label={`Add ${dish.name}`}>
                  <Plus size={14} aria-hidden='true' /> Add
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default DishList
