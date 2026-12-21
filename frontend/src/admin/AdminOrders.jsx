import React, { useMemo, useState } from 'react'
import { useAdminOrders } from './hooks/useAdminOrders'
import { isActive, isCancelled } from './utils/orders'
import { SORTS, sortOrders } from './utils/orderSort'
import { useIsCompact } from './hooks/useMediaQuery'
import { useStoredChoice } from './hooks/useStoredChoice'
import ListControls from './components/ListControls'
import HintButton from './components/HintButton'
import OrderRow from './components/OrderRow'
import OrderListItem from './components/OrderListItem'
import OrderPreview from './components/OrderPreview'
import OrderSheet from './components/OrderSheet'
import PrintTicketModal from './components/PrintTicketModal'

const FILTERS = [
  ['all', 'All', () => true],
  ['active', 'In progress', isActive],
  ['done', 'Delivered', (o) => o.payment && o.status === 'Delivered'],
  ['unpaid', 'Unpaid', (o) => !o.payment && !isCancelled(o)],
  ['cancelled', 'Cancelled', isCancelled],
]

const SORT_IDS = SORTS.map(([id]) => id)

// Every order, filtered and sorted from the toolbar. Desktop: the picked
// order's dish ticket beside a labelled table. Phones and tablets: a tappable
// list with a bottom sheet.
const AdminOrders = () => {
  const { orders, load, setStatus, saving } = useAdminOrders()
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useStoredChoice('adminOrdersSort', SORT_IDS, 'status')
  const [ticketFor, setTicketFor] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const compact = useIsCompact()

  const counts = useMemo(() => Object.fromEntries(
    FILTERS.map(([id, , test]) => [id, (orders ?? []).filter(test).length])
  ), [orders])

  const matches = (orders ?? []).filter(FILTERS.find(([id]) => id === filter)[2])
  const shown = sortOrders(matches, sort)
  // Desktop previews the picked order (or the first one); on phones and
  // tablets nothing opens until an order is tapped.
  const picked = shown.find((o) => o._id === selectedId) ?? null
  const selected = compact ? picked : picked ?? shown[0] ?? null

  return (
    <section>
      <header className='admin-head'>
        <div>
          <h1>
            Orders <span lang='ja'>注文</span>
            <HintButton>Tap a status to move an order along; the customer&apos;s tracker follows.</HintButton>
          </h1>
        </div>
        <button type='button' className='admin-btn is-ghost' onClick={load}>Refresh</button>
      </header>

      <ListControls
        filters={FILTERS}
        filter={filter}
        onFilter={setFilter}
        sorts={SORTS}
        sort={sort}
        onSort={setSort}
        counts={counts}
      />

      {orders === null ? <p className='admin-empty'>Loading orders…</p>
        : shown.length === 0 ? <p className='admin-empty'>No orders here.</p>
        : (
          compact ? (
            <div className='admin-list'>
              {shown.map((order) => (
                <OrderListItem key={order._id} order={order} open={order._id === selected?._id} onSelect={(o) => setSelectedId(o._id)} />
              ))}
            </div>
          ) : (
            <div className='admin-split'>
              <OrderPreview order={selected} onPrint={setTicketFor} />
              <div className='admin-ot'>
                <div className='admin-ot-head' aria-hidden='true'>
                  <span>Order</span><span>Customer</span><span>Phone &amp; address</span><span>Total</span><span>Ticket</span><span>Status</span>
                </div>
                {shown.map((order) => (
                  <OrderRow
                    key={order._id}
                    order={order}
                    selected={order._id === selected?._id}
                    busy={saving === order._id}
                    onSelect={(o) => setSelectedId(o._id)}
                    onStatus={setStatus}
                    onPrint={setTicketFor}
                  />
                ))}
              </div>
            </div>
          )
        )}

      {compact && selected && (
        <OrderSheet
          order={selected}
          busy={saving === selected._id}
          onClose={() => setSelectedId(null)}
          onStatus={setStatus}
          onPrint={setTicketFor}
        />
      )}

      {ticketFor && <PrintTicketModal order={ticketFor} onClose={() => setTicketFor(null)} />}
    </section>
  )
}

export default AdminOrders
