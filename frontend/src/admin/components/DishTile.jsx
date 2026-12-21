import React from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { ratingOf } from '../utils/dishSort'
import StarRating from './StarRating'

// One dish on a shelf: photo, name, price and delete.
const DishTile = ({ dish, busy, onEdit, onRemove }) => (
  <article className='admin-tile'>
    <img src={imageUrl(dish.image)} alt='' loading='lazy' />
    <div className='admin-tile-body'>
      <b title={dish.name}>{dish.name}</b>
      <p title={dish.description}>{dish.description}</p>
      <div className='admin-tile-foot'>
        <b className='admin-tile-price'>{formatPrice(dish.price)}</b>
        <StarRating value={ratingOf(dish)} />
        <span className='admin-tile-acts'>
        <button
          type='button'
          className='admin-tile-act'
          disabled={busy}
          onClick={() => onEdit(dish)}
          title={`Edit ${dish.name}`}
          aria-label={`Edit ${dish.name}`}
        >
          <Pencil size={15} aria-hidden='true' />
        </button>
        <button
          type='button'
          className='admin-tile-act is-del'
          disabled={busy}
          onClick={() => onRemove(dish)}
          title={`Delete ${dish.name}`}
          aria-label={`Delete ${dish.name}`}
        >
          <Trash2 size={15} aria-hidden='true' />
        </button>
        </span>
      </div>
    </div>
  </article>
)

export default DishTile
