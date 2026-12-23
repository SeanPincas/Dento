import React, { useState } from 'react'
import { usePageSize } from '../hooks/usePageSize'
import DishTile from './DishTile'
import Pager from './Pager'

// One category as a shelf: a full row of tiles, paged rather than scrolled.
const DishShelf = ({ shelf, busyId, onEdit, onRemove, onSeeAll }) => {
  const { ref, columns, pageSize } = usePageSize()
  const [page, setPage] = useState(0)
  const count = shelf.dishes.length
  const pages = Math.max(1, Math.ceil(count / pageSize))
  const safePage = Math.min(page, pages - 1)
  const shown = shelf.dishes.slice(safePage * pageSize, safePage * pageSize + pageSize)

  return (
    <section className='admin-shelf'>
      <header className='admin-shelf-head'>
        <h2>{shelf.name} {shelf.jp && <span lang='ja'>{shelf.jp}</span>}</h2>
        <em>{count} {count === 1 ? 'dish' : 'dishes'}</em>
        <Pager page={safePage} pages={pages} onPage={setPage} label={`page of ${shelf.name}`} />
        <button type='button' className='admin-shelf-all' onClick={() => onSeeAll(shelf.name)}>See all →</button>
      </header>

      <div className='admin-shelf-row' ref={ref} style={{ '--cols': columns }}>
        {shown.map((dish) => (
          <DishTile key={dish._id} dish={dish} busy={busyId === dish._id} onEdit={onEdit} onRemove={onRemove} />
        ))}
      </div>
    </section>
  )
}

export default DishShelf
