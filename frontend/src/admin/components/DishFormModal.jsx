import React, { useContext, useEffect, useState } from 'react'
import { ChevronDown, Loader2, Plus, Save } from 'lucide-react'
import Modal from '../../components/ui/Modal/Modal'
import { menu_list } from '../../assets/assets'
import { StoreContext } from '../../context/StoreContext'
import { api, imageUrl } from '../../services/api'
import { useAdmin } from '../adminContext'
import { toWebp } from '../utils/image'
import { kanjiOf } from '../utils/dishGroups'
import PhotoPicker from './PhotoPicker'
import StarRating from './StarRating'
import DishFactsFields from './DishFactsFields'
import { DEFAULT_RATING, ratingOf } from '../utils/dishSort'
import { EMPTY_FACTS, FACTS_PARTS, appendFacts, factsFilled, factsOf } from '../utils/dishFacts'

const CATEGORIES = menu_list.map((m) => m.menu_name)
const NAME_MAX = 60
const DESC_MAX = 300
const EMPTY = { name: '', description: '', price: '', category: CATEGORIES[0], rating: DEFAULT_RATING }

// One slip for both jobs: adding a dish, or editing the dish passed in.
// Editing keeps the current photo unless a new one is dropped in.
const DishFormModal = ({ dish, category, onClose }) => {
  const editing = Boolean(dish)
  const { food_list, reloadMenu } = useContext(StoreContext)
  const { token, notify, checkAuth } = useAdmin()
  const [data, setData] = useState(() => (editing
    ? { name: dish.name, description: dish.description, price: String(dish.price), category: dish.category, rating: ratingOf(dish) }
    : { ...EMPTY, category: category ?? EMPTY.category }))
  const [facts, setFacts] = useState(() => (editing ? factsOf(dish) : EMPTY_FACTS))
  const [openFacts, setOpenFacts] = useState(false)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(editing ? imageUrl(dish.image) : '')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!image) return undefined
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  const change = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }))

  const pickPhoto = (file) => {
    setImage(file)
    if (!file) setPreview(editing ? imageUrl(dish.image) : '')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!editing && !image) return notify('Choose a photo for the dish', 'error')
    setBusy(true)
    try {
      const form = new FormData()
      if (editing) form.append('id', dish._id)
      form.append('name', data.name.trim())
      form.append('description', data.description.trim())
      form.append('price', Number(data.price))
      form.append('category', data.category)
      form.append('rating', data.rating)
      appendFacts(form, facts)
      if (image) form.append('image', await toWebp(image))
      const r = editing ? await api.updateFood(token, form) : await api.addFood(token, form)
      if (!checkAuth(r)) return
      if (r.success) {
        notify(editing ? `"${data.name.trim()}" updated` : `"${data.name.trim()}" added to the menu`)
        await reloadMenu()
        onClose()
      } else {
        notify(r.message, 'error')
      }
    } catch {
      notify(editing ? 'Could not save the dish' : 'Could not add the dish', 'error')
    } finally {
      setBusy(false)
    }
  }

  const filled = factsFilled(facts)

  return (
    <Modal onClose={busy ? () => {} : onClose} label={editing ? `Edit ${dish.name}` : 'Add a dish'} position='center' className='admin-slipform'>
      <button type='button' className='admin-sf-close' onClick={onClose} disabled={busy} aria-label='Close'>×</button>
      <span className='admin-sf-stamp' lang='ja' aria-hidden='true'>{editing ? '改' : '新'}</span>

      <header className='admin-sf-head'>
        <b>DENTO <span lang='ja'>伝票</span></b>
        <small>{editing ? 'EDIT DISH' : 'NEW DISH'}</small>
      </header>

      <div className='admin-slip-rule' />

      <form className='admin-sf-grid' onSubmit={submit}>
        <PhotoPicker preview={preview} name={data.name} disabled={busy} onPick={pickPhoto} />

        <div className='admin-sf-fields'>
          <label className='admin-sf-row'>
            <span>Name</span>
            <span className='admin-sf-line'>
              <input name='name' value={data.name} onChange={change} placeholder='Salmon Nigiri' required maxLength={NAME_MAX} autoFocus disabled={busy} />
              <em>{NAME_MAX - data.name.length}</em>
            </span>
          </label>

          <label className='admin-sf-row'>
            <span>Details</span>
            <span className='admin-sf-line'>
              <textarea name='description' value={data.description} onChange={change} rows={2} placeholder='Fresh salmon over seasoned rice.' required maxLength={DESC_MAX} disabled={busy} />
              <em>{DESC_MAX - data.description.length}</em>
            </span>
          </label>

          <label className='admin-sf-row'>
            <span>Price</span>
            <span className='admin-sf-line is-price'>
              <i aria-hidden='true'>₱</i>
              <input name='price' type='number' min='1' step='1' value={data.price} onChange={change} placeholder='49' required disabled={busy} />
            </span>
          </label>

          <div className='admin-sf-row'>
            <span>Rating</span>
            <span className='admin-sf-line is-stars'>
              <StarRating value={data.rating} onPick={(rating) => setData((d) => ({ ...d, rating }))} label='Dish rating' />
            </span>
          </div>

          <label className='admin-sf-row'>
            <span>Category</span>
            <span className='admin-sf-line is-select'>
              <select name='category' value={data.category} onChange={change} disabled={busy}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}{kanjiOf(c) ? ` · ${kanjiOf(c)}` : ''}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden='true' />
            </span>
          </label>
        </div>

        <div className='admin-sf-facts-block'>
          <div className='admin-slip-rule' />
          <button
            type='button'
            className='admin-sf-toggle'
            aria-expanded={openFacts}
            onClick={() => setOpenFacts((v) => !v)}
          >
            <span>Kitchen card <span lang='ja'>内訳</span></span>
            <em>{filled} of {FACTS_PARTS} filled in</em>
            <ChevronDown size={17} aria-hidden='true' />
          </button>
          <p className='admin-sf-why'>Ingredients, allergens and nutrition. The assistant answers customers from these.</p>
          {openFacts && <DishFactsFields facts={facts} onChange={setFacts} disabled={busy} />}
        </div>

        <div className='admin-sf-foot'>
          <div className='admin-slip-rule' />
          <div className='admin-sf-actions'>
            <p>{editing ? 'Changes show on the menu straight away' : `Added to the menu straight away · ${food_list.length} dishes now`}</p>
            <button type='button' className='admin-sf-btn' onClick={onClose} disabled={busy}>Cancel</button>
            <button type='submit' className='admin-sf-btn is-dark' disabled={busy}>
              {busy
                ? <><Loader2 size={15} className='admin-spin' aria-hidden='true' /> {editing ? 'Saving…' : 'Adding…'}</>
                : editing
                  ? <><Save size={15} aria-hidden='true' /> Save changes</>
                  : <><Plus size={15} aria-hidden='true' /> Add to menu</>}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default DishFormModal
