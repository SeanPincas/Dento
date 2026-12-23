import React, { memo, useEffect, useState } from 'react'
import './FoodItem.css'
import { CATEGORY_JP } from '../../utils/dishSearch'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import QuantityStepper from '../ui/QuantityStepper/QuantityStepper'
import { Star } from 'lucide-react'

// Full-image dish card (design 5b): Japanese name top-left, price top-right,
// and a frosted glass panel that expands to show the description and a
// quantity you can type.
// Temporarily off: hide the round count while a dish isn't in the order.
const SHOW_ZERO_COUNT = false

// Memoised: FoodDisplay passes this dish's own `qty`, so a card only
// re-renders when its dish, its count or its highlight changes (not when
// another dish is added or a pop-up opens).
const FoodItem = memo(({ id, name, price, description, image, category, rating = 4, qty = 0, located = false }) => {
  const [pinned, setPinned] = useState(false)

  // Opened from the order slip: hold the panel open while highlighted so
  // quantities can be changed here; it closes again afterwards (hover still opens it).
  useEffect(() => { setPinned(located) }, [located])

  const ratingLabel = `${Number(rating).toFixed(rating % 1 ? 1 : 0)}/5`

  return (
    <article id={`dish-${id}`} className={`food-item${pinned ? ' open' : ''}${located ? ' is-located' : ''}`}>
      <img className='food-item-image' src={imageUrl(image)} alt={name} loading='lazy' decoding='async' />
      <span className='food-item-jp' aria-hidden='true'>{CATEGORY_JP[category] ?? ''}</span>
      <span className='food-item-price'>{formatPrice(price)}</span>

      <div className='food-item-panel'>
        {/* One row: category + name stacked, then rating and the add/count button. */}
        <div className='food-item-row'>
          <div className='food-item-title'>
            <span className='food-item-category'>{category}</span>
            <h3>{name}</h3>
          </div>
          <span className='food-item-rating' aria-label={`Rated ${ratingLabel}`}>
            <Star size={13} color='#f0c48a' fill='#f0c48a' aria-hidden='true' />
            {ratingLabel}
          </span>
          {/* Order count, shown once the dish is ordered. Tapping it opens the
              panel on touch screens. To show "0" again for unordered dishes,
              set SHOW_ZERO_COUNT to true (styled by .is-empty). */}
          {(qty > 0 || SHOW_ZERO_COUNT) && <button
            type='button'
            className={`food-item-count${qty === 0 ? ' is-empty' : ''}`}
            aria-label={`${qty} ${name} in your order. Show quantity`}
            aria-expanded={pinned}
            onClick={() => setPinned((p) => !p)}
          >
            {qty}
          </button>}
        </div>

        {/* Expands on hover or focus, or when the order count is tapped (touch screens). */}
        <div className='food-item-more'>
          <p className='food-item-desc'>{description}</p>
          <div className='food-item-qty'>
            <label htmlFor={`qty-${id}`}>Quantity</label>
            <QuantityStepper itemId={id} itemName={name} qty={qty} inputId={`qty-${id}`} variant='glass' />
          </div>
        </div>
      </div>
    </article>
  )
})
FoodItem.displayName = 'FoodItem'

export default FoodItem
