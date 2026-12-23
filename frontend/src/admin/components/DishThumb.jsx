import React from 'react'
import { imageUrl } from '../../services/api'

// The first dish's photo, with "+N" when the order holds more dishes.
const DishThumb = ({ items, size = 46 }) => {
  const [first] = items
  const more = items.length - 1
  return (
    <span className='admin-thumb' style={{ '--s': `${size}px` }} aria-hidden='true'>
      <img src={imageUrl(first?.image)} alt='' loading='lazy' />
      {more > 0 && <i>+{more}</i>}
    </span>
  )
}

export default DishThumb
