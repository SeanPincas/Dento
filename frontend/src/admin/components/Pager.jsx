import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Prev / next with the page count between them. Renders nothing on one page.
const Pager = ({ page, pages, onPage, label = 'page' }) => {
  if (pages <= 1) return null
  return (
    <div className='admin-pager'>
      <button type='button' disabled={page === 0} onClick={() => onPage(page - 1)} aria-label={`Previous ${label}`}>
        <ChevronLeft size={17} aria-hidden='true' />
      </button>
      <span>{page + 1} / {pages}</span>
      <button type='button' disabled={page >= pages - 1} onClick={() => onPage(page + 1)} aria-label={`Next ${label}`}>
        <ChevronRight size={17} aria-hidden='true' />
      </button>
    </div>
  )
}

export default Pager
