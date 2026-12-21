import React, { useRef, useState } from 'react'
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react'

// Dish photo: click or drag a file in. Once chosen it shows the photo with
// Replace and Remove on top.
const PhotoPicker = ({ preview, name, disabled, onPick }) => {
  const input = useRef(null)
  const [dragging, setDragging] = useState(false)

  const take = (files) => {
    const file = [...(files ?? [])].find((f) => f.type.startsWith('image/'))
    if (file) onPick(file)
  }

  return (
    <div
      className={`admin-photo${preview ? ' has-photo' : ''}${dragging ? ' is-drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (!disabled) take(e.dataTransfer.files) }}
    >
      <input
        ref={input}
        id='admin-photo-input'
        type='file'
        accept='image/*'
        disabled={disabled}
        onChange={(e) => take(e.target.files)}
      />

      {preview ? (
        <>
          <img src={preview} alt={name ? `Photo of ${name}` : 'The dish photo you chose'} />
          <div className='admin-photo-actions'>
            <button type='button' disabled={disabled} onClick={() => input.current?.click()}>
              <RefreshCw size={15} aria-hidden='true' /> Replace
            </button>
            <button type='button' disabled={disabled} onClick={() => { onPick(null); if (input.current) input.current.value = '' }}>
              <Trash2 size={15} aria-hidden='true' /> Remove
            </button>
          </div>
        </>
      ) : (
        <label htmlFor='admin-photo-input' className='admin-photo-drop'>
          <ImagePlus size={26} aria-hidden='true' />
          <b>{dragging ? 'Drop the photo here' : 'Add a photo'}</b>
          <small>Click to choose, or drag one in<br />JPG, PNG or WebP · saved as WebP</small>
        </label>
      )}
    </div>
  )
}

export default PhotoPicker
