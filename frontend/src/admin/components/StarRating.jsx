import React from 'react'
import { Star } from 'lucide-react'

// Read-only stars, or five buttons to set the rating when onPick is given.
const StarRating = ({ value, onPick, size = 14, label }) => {
  const stars = [1, 2, 3, 4, 5]

  if (!onPick) {
    return (
      <span className='admin-stars' title={`${value} out of 5`} aria-label={`Rated ${value} out of 5`}>
        <Star size={size} fill='#e0a23a' color='#e0a23a' aria-hidden='true' />
        {value}
      </span>
    )
  }

  return (
    <span className='admin-stars is-pick' role='radiogroup' aria-label={label ?? 'Rating'}>
      {stars.map((n) => (
        <button
          key={n}
          type='button'
          role='radio'
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? '' : 's'}`}
          onClick={() => onPick(n)}
        >
          <Star size={18} fill={n <= value ? '#e0a23a' : 'none'} color={n <= value ? '#e0a23a' : '#c9b48f'} aria-hidden='true' />
        </button>
      ))}
      <em>{value} / 5</em>
    </span>
  )
}

export default StarRating
