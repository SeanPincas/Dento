import React from 'react'
import { ChevronDown, Search, X } from 'lucide-react'

const Select = ({ label, value, options, onChange }) => (
  <label className='admin-toolbar-item'>
    <span>{label}</span>
    <span className='admin-toolbar-box'>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
      <ChevronDown size={16} aria-hidden='true' />
    </span>
  </label>
)

// Search, category, price range and sorting for the dishes.
const DishFilters = ({ query, onQuery, category, categories, onCategory, sort, sorts, onSort, price, bounds, onPrice, dirty, onClear }) => (
  <div className='admin-toolbar'>
    <label className='admin-toolbar-item admin-search-field'>
      <span>Search</span>
      <span className='admin-toolbar-box'>
        <Search size={16} aria-hidden='true' />
        <input type='search' placeholder='Dish, category or words in the description…' value={query} onChange={(e) => onQuery(e.target.value)} />
      </span>
    </label>

    <Select label='Category' value={category} options={categories} onChange={onCategory} />

    <div className='admin-toolbar-item'>
      <span>Price</span>
      <span className='admin-toolbar-box admin-price-range'>
        <i aria-hidden='true'>₱</i>
        <input
          type='number'
          min='0'
          inputMode='numeric'
          placeholder={String(bounds.lowest)}
          value={price.min}
          onChange={(e) => onPrice({ ...price, min: e.target.value })}
          aria-label='Lowest price'
        />
        <em aria-hidden='true'>–</em>
        <input
          type='number'
          min='0'
          inputMode='numeric'
          placeholder={String(bounds.highest)}
          value={price.max}
          onChange={(e) => onPrice({ ...price, max: e.target.value })}
          aria-label='Highest price'
        />
      </span>
    </div>

    <Select label='Sort by' value={sort} options={sorts} onChange={onSort} />

    {dirty && (
      <button type='button' className='admin-clear' onClick={onClear}>
        <X size={15} aria-hidden='true' /> Clear
      </button>
    )}
  </div>
)

export default DishFilters
