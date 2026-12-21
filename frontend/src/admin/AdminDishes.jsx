import React, { useContext, useMemo, useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { StoreContext } from '../context/StoreContext'
import { api, imageUrl } from '../services/api'
import { formatPrice } from '../utils/format'
import { useAdmin } from './adminContext'
import { usePageSize } from './hooks/usePageSize'
import { useStoredChoice } from './hooks/useStoredChoice'
import { kanjiOf, matchesQuery, shelvesOf } from './utils/dishGroups'
import { SORTS, inPriceRange, priceBounds, sortDishes } from './utils/dishSort'
import DishFilters from './components/DishFilters'
import DishShelf from './components/DishShelf'
import DishTile from './components/DishTile'
import DishFormModal from './components/DishFormModal'
import ConfirmModal from './components/ConfirmModal'
import Pager from './components/Pager'

const SORT_IDS = SORTS.map(([id]) => id)
const NO_PRICE = { min: '', max: '' }

// The menu as shelves: one row per category, paged. Searching, choosing a
// category or setting a price range swaps the shelves for a sorted grid.
const AdminDishes = () => {
  const { food_list, reloadMenu } = useContext(StoreContext)
  const { token, notify, checkAuth } = useAdmin()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [price, setPrice] = useState(NO_PRICE)
  const [sort, setSort] = useStoredChoice('adminDishSort', SORT_IDS, 'az')
  const [addTo, setAddTo] = useState(null)
  const [editing, setEditing] = useState(null)
  const [confirming, setConfirming] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [page, setPage] = useState(0)
  // The grid pages three rows at a time; each shelf pages a row.
  const { ref: gridRef, columns, pageSize } = usePageSize(188, 14, 3)

  const bounds = useMemo(() => priceBounds(food_list), [food_list])
  const categories = useMemo(() => [
    ['all', `All categories (${food_list.length})`],
    ...shelvesOf(food_list).map((shelf) => [shelf.name, `${shelf.name}${shelf.jp ? ` · ${shelf.jp}` : ''} (${shelf.dishes.length})`]),
  ], [food_list])

  const found = useMemo(
    () => sortDishes(food_list.filter((d) => matchesQuery(d, query) && inPriceRange(d, price)), sort),
    [food_list, query, price, sort],
  )
  const shelves = useMemo(() => shelvesOf(found).map((shelf) => ({ ...shelf, dishes: sortDishes(shelf.dishes, sort) })), [found, sort])

  const filtering = Boolean(query.trim()) || category !== 'all' || Boolean(price.min) || Boolean(price.max)
  const grid = filtering ? found.filter((d) => category === 'all' || d.category === category) : null
  const pages = grid ? Math.max(1, Math.ceil(grid.length / pageSize)) : 1
  const safePage = Math.min(page, pages - 1)
  const pageDishes = grid ? grid.slice(safePage * pageSize, safePage * pageSize + pageSize) : []

  const reset = (changes) => {
    setPage(0)
    changes()
  }

  const clear = () => reset(() => {
    setQuery('')
    setCategory('all')
    setPrice(NO_PRICE)
  })

  const remove = async () => {
    const dish = confirming
    setRemoving(dish._id)
    try {
      const r = await api.removeFood(token, dish._id)
      if (!checkAuth(r)) return
      if (r.success) {
        notify(`"${dish.name}" removed`)
        setConfirming(null)
        await reloadMenu()
      } else {
        notify(r.message, 'error')
      }
    } catch {
      notify('Could not remove the dish', 'error')
    } finally {
      setRemoving(null)
    }
  }

  return (
    <section>
      <header className='admin-head'>
        <div>
          <h1>Dishes <span lang='ja'>献立</span></h1>
          <p>{food_list.length} dishes in {shelvesOf(food_list).length} categories</p>
        </div>
        <button type='button' className='admin-btn is-brown' onClick={() => setAddTo(category === 'all' ? '' : category)}>
          <Plus size={17} aria-hidden='true' /> Add dish
        </button>
      </header>

      <DishFilters
        query={query}
        onQuery={(value) => reset(() => setQuery(value))}
        category={category}
        categories={categories}
        onCategory={(value) => reset(() => setCategory(value))}
        sort={sort}
        sorts={SORTS}
        onSort={setSort}
        price={price}
        bounds={bounds}
        onPrice={(value) => reset(() => setPrice(value))}
        dirty={filtering}
        onClear={clear}
      />

      {grid ? (
        <>
          <div className='admin-grid-head'>
            {category !== 'all' && (
              <button type='button' className='admin-back' onClick={() => reset(() => setCategory('all'))}>
                <ArrowLeft size={16} aria-hidden='true' /> All categories
              </button>
            )}
            <h2>
              {category === 'all' ? `${grid.length} ${grid.length === 1 ? 'dish' : 'dishes'}` : <>{category} {kanjiOf(category) && <span lang='ja'>{kanjiOf(category)}</span>}</>}
              {category !== 'all' && <em> · {grid.length}</em>}
            </h2>
          </div>

          {grid.length === 0 ? <p className='admin-empty'>No dishes match these filters.</p> : (
            <>
              <div className='admin-grid' ref={gridRef} style={{ '--cols': columns }}>
                {pageDishes.map((dish) => (
                  <DishTile key={dish._id} dish={dish} busy={removing === dish._id} onEdit={setEditing} onRemove={setConfirming} />
                ))}
              </div>
              <div className='admin-pager-foot'>
                <Pager page={safePage} pages={pages} onPage={setPage} />
              </div>
            </>
          )}
        </>
      ) : (
        shelves.map((shelf) => (
          <DishShelf
            key={shelf.name}
            shelf={shelf}
            busyId={removing}
            onEdit={setEditing}
            onRemove={setConfirming}
            onSeeAll={(name) => reset(() => setCategory(name))}
          />
        ))
      )}

      {addTo !== null && <DishFormModal category={addTo || undefined} onClose={() => setAddTo(null)} />}
      {editing && <DishFormModal dish={editing} onClose={() => setEditing(null)} />}

      {confirming && (
        <ConfirmModal
          title='Delete dish'
          stamp='削'
          confirmLabel='Delete dish'
          busyLabel='Deleting…'
          busy={removing === confirming._id}
          onConfirm={remove}
          onClose={() => setConfirming(null)}
        >
          <img src={imageUrl(confirming.image)} alt='' />
          <div>
            <b>{confirming.name}</b>
            <span>{confirming.category} · {formatPrice(confirming.price)}</span>
            <p>It comes off the menu straight away. Past orders keep it.</p>
          </div>
        </ConfirmModal>
      )}
    </section>
  )
}

export default AdminDishes
