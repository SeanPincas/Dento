import React, { useContext, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StoreContext } from '../context/StoreContext'
import { formatPrice } from '../utils/format'
import { useAdminOrders } from './hooks/useAdminOrders'
import { useStoredChoice } from './hooks/useStoredChoice'
import { RANGES } from './utils/period'
import { REGULAR_MONTH, REGULAR_WEEK, computeStats, pct } from './utils/stats'
import Panel from './components/Panel'
import RangePicker from './components/RangePicker'
import StatTiles from './components/StatTiles'
import TopDishes from './components/TopDishes'
import RegularsList from './components/RegularsList'
import WaitingOrders from './components/WaitingOrders'
import PrintTicketModal from './components/PrintTicketModal'
import RevenueBars from './charts/RevenueBars'
import ConversionLine from './charts/ConversionLine'
import Heatmap, { HeatKey } from './charts/Heatmap'
import HBars from './charts/HBars'

const RANGE_IDS = RANGES.map(([id]) => id)

// The admin home. Layout only: the numbers come from utils/stats.js and each
// chart is its own component in charts/.
const AdminDashboard = () => {
  const { orders, load, setStatus, saving } = useAdminOrders()
  const [range, setRange] = useStoredChoice('adminStatsRange', RANGE_IDS, 'week')
  const { food_list } = useContext(StoreContext)
  const [ticketFor, setTicketFor] = useState(null)
  const d = useMemo(() => computeStats(orders, range, food_list), [orders, range, food_list])
  const loading = orders === null
  const period = RANGES.find(([id]) => id === range)[1].toLowerCase()
  const empty = (text) => <p className='admin-empty'>{loading ? 'Loading…' : text}</p>
  const noPaid = empty('No paid orders yet.')

  return (
    <section>
      <header className='admin-head'>
        <div>
          <h1>Stats <span lang='ja'>統計</span></h1>
          <p>{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <div className='admin-head-tools'>
          <RangePicker ranges={RANGES} value={range} onChange={setRange} />
          <button type='button' className='admin-btn is-ghost' onClick={load}>Refresh</button>
        </div>
      </header>

      <StatTiles tiles={d.tiles} loading={loading} />

      <div className='admin-dash'>
        <Panel title={`Revenue · ${period}`} className='is-revenue'>
          <RevenueBars buckets={d.buckets} />
        </Panel>

        <Panel
          title='Checkout conversion'
          figure={d.conversion === null ? '—' : `${d.conversion}%`}
          note={d.tried ? `${d.tried} checkouts started` : 'No checkouts yet'}
          className='is-conversion'
        >
          <ConversionLine buckets={d.buckets} />
        </Panel>

        <Panel title='Most ordered' className='is-top'>
          {d.top.length ? <TopDishes dishes={d.top} /> : noPaid}
        </Panel>

        <Panel title='Top rated' className='is-rated'>
          <p className='admin-empty'>Dish ratings aren't collected yet. Once customers can rate their orders, the best rated dishes show here.</p>
        </Panel>

        <Panel title='Lowest dishes' note='Fewest orders, including none' className='is-low'>
          {d.lowest.length ? <TopDishes dishes={d.lowest} tone='low' /> : empty('No dishes on the menu.')}
        </Panel>

        <Panel title='By category' className='is-category'>
          {d.byCategory.length ? (
            <HBars rows={d.byCategory.map((c) => ({
              name: c.name,
              share: pct(c.total, d.byCategory[0].total),
              value: `${pct(c.total, d.categoryTotal)}%`,
              title: `${c.name}: ${formatPrice(c.total)} (${pct(c.total, d.categoryTotal)}% of dish sales)`,
            }))} />
          ) : noPaid}
        </Panel>

        <Panel title={`Busiest times · ${period}`} className='is-heat'>
          <Heatmap heat={d.heat} max={d.heatMax} />
          <HeatKey />
        </Panel>

        <Panel
          title='Regulars now'
          figure={d.regularCount}
          note={`${REGULAR_WEEK}+ orders in 7 days or ${REGULAR_MONTH}+ in 30`}
          className='is-regulars'
        >
          {d.regulars.length ? <RegularsList customers={d.regulars} /> : empty('No regulars right now.')}
        </Panel>

        <Panel title='Where orders go' className='is-cities'>
          {d.byCity.length ? (
            <HBars rows={d.byCity.map((c) => ({
              name: c.name,
              share: pct(c.count, d.cityMax),
              value: c.count,
              title: `${c.name}: ${c.count} ${c.count === 1 ? 'order' : 'orders'} · ${formatPrice(c.total)}`,
            }))} />
          ) : noPaid}
        </Panel>

        <Panel
          title={<>Waiting orders {d.waiting > 0 && <span>{d.waiting}</span>}</>}
          action={<Link to='/admin/orders'>All orders →</Link>}
          className='is-waiting'
        >
          {d.queue.length ? <WaitingOrders orders={d.queue} saving={saving} onStatus={setStatus} onPrint={setTicketFor} /> : empty('Nothing waiting. The kitchen is clear.')}
        </Panel>
      </div>

      {ticketFor && <PrintTicketModal order={ticketFor} onClose={() => setTicketFor(null)} />}
    </section>
  )
}

export default AdminDashboard
