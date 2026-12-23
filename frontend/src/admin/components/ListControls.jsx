import React from 'react'
import { ChevronDown } from 'lucide-react'

// A labelled dropdown. Native <select>, so phones show their own picker.
const Field = ({ label, value, options, onChange }) => (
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

// The orders toolbar: which orders to show, and in what order.
const ListControls = ({ filters, filter, onFilter, sorts, sort, onSort, counts }) => (
  <div className='admin-toolbar'>
    <Field
      label='Show'
      value={filter}
      onChange={onFilter}
      options={filters.map(([id, text]) => [id, `${text} (${counts[id] ?? 0})`])}
    />
    <Field label='Sort by' value={sort} onChange={onSort} options={sorts} />
  </div>
)

export default ListControls
