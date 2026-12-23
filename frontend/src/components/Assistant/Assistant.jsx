import React, { useContext, useEffect, useRef, useState } from 'react'
import { Pencil, Plus, Send, X } from 'lucide-react'
import { StoreContext } from '../../context/StoreContext'
import { api, imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { OPENING, answer } from './assistantReplies'
import OrderList from './OrderList'
import MessageText from './MessageText'
import DishList from './DishList'
import { usePicks } from './usePicks'
import { orderRows } from './slipLines'
import { useCartProposals } from './useCartProposals'
import { useSwing } from '../../hooks/useSwing'
import KitchenOrders from './KitchenOrders'
import { WHICH_LIST, askWhich, lessOfWhat, isOrderQuestion, isReviewRequest, isUnclearList, ordersToShow, statusText } from './orderStatus'
import './Assistant.css'

// Today's allowance, drawn as a ring beside the footer note. A dashed ring
// means the caps are switched off for development.
const UsageRing = ({ usage }) => {
  if (!usage) return null
  const { used = 0, cap = 0, unlimited = false } = usage
  const share = cap > 0 ? Math.min(1, used / cap) : 0
  const length = 2 * Math.PI * 7
  const label = unlimited
    ? `Limits off for development · ${used} answered today`
    : `${used} of ${cap} answers used today`

  return (
    <span className={`asst-ring${unlimited ? ' is-dev' : ''}`} title={label}>
      <svg width='18' height='18' viewBox='0 0 18 18' aria-hidden='true'>
        <circle cx='9' cy='9' r='7' fill='none' strokeWidth='2.5' className='asst-ring-track' />
        {!unlimited && share > 0 && (
          <circle
            cx='9' cy='9' r='7' fill='none' strokeWidth='2.5' strokeLinecap='round'
            className='asst-ring-fill'
            strokeDasharray={`${share * length} ${length}`}
            transform='rotate(-90 9 9)'
          />
        )}
      </svg>
      <b>{unlimited ? 'dev' : `${Math.round(share * 100)}%`}</b>
      <span className='visually-hidden'>{label}</span>
    </span>
  )
}

// The thread entries for one reply: what she says, then the order list if the
// message changed it.
const replyTurns = ({ text, options, dish, dishes, rows, orders }) => {
  const turns = [
    { from: 'bot', text, dish, dishes },
    ...(rows?.length ? [{ from: 'list', rows }] : []),
    ...(orders?.length ? [{ from: 'orders', orders }] : []),
  ]
  // Choices sit under whatever comes last, or they would not be shown.
  turns[turns.length - 1].options = options
  return turns
}

const FIRST = [{ from: 'bot', text: OPENING.text, options: OPENING.options }]

// Akari's nudges by the lantern. One shows for 15s, rests for 30s, then the
// next one takes its turn, so the corner never repeats itself for long.
const TIPS = [
  'Hungry? I can tell you what is in any dish.',
  'First time here? I can walk you through the menu.',
  'Tell me what you feel like and I will find it.',
  'Allergic to something? Ask me before you order.',
  'Watching your sugar or your iron? I can help you choose.',
  'Curious what goes into the broth? Just ask.',
  'Ask me what the kitchen is busiest with tonight.',
  'Something light, something filling — your call.',
  'Already ordered? I can tell you where it is.',
  'Dessert at the end? I have a suggestion.',
]
const TIP_SHOW = 15000
const TIP_REST = 30000

// The kitchen helper: a lantern bottom-left that opens a chat panel above
// itself. Answers come from the backend (/api/assistant) when it is switched
// on; if it is off or unreachable the same rules run in the browser, so the
// widget is never dead.
const Assistant = () => {
  const { food_list, getCartCount, token, cartItems } = useContext(StoreContext)
  const getCartItems = () => cartItems
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState(FIRST)
  const [draft, setDraft] = useState('')
  const [tip, setTip] = useState(() => Math.floor(Math.random() * TIPS.length))
  const [tipUp, setTipUp] = useState(true)
  const [tipsDone, setTipsDone] = useState(false)
  const [server, setServer] = useState(null) // null = not asked yet
  const [thinking, setThinking] = useState(false)
  const [usage, setUsage] = useState(null)
  const [own, setOwn] = useState(false)
  const [ownDraft, setOwnDraft] = useState('')
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const wrapRef = useRef(null)
  const commit = useCartProposals({ server })
  const tray = usePicks({ commit, setTurns, onConfirmed: () => setOpen(false) })

  // The lantern swings when the panel opens or closes, and on each reply.
  const lantern = useSwing([open, turns.filter((turn) => turn.from === 'bot').length])

  // A new reply is read from its beginning: the question goes to the top of the
  // panel with the answer under it. A short answer cannot scroll that far, so it
  // simply sits at the bottom.
  const shown = useRef({ count: turns.length, open: false })
  useEffect(() => {
    const body = bodyRef.current
    const before = shown.current
    shown.current = { count: turns.length, open }
    if (!open || !body) return

    const added = turns.slice(before.count)
    const talk = added.some((turn) => turn.from === 'me' || turn.from === 'bot')
    const asked = body.querySelectorAll('.asst-row.is-me')
    const question = asked[asked.length - 1]
    // A card or note from the Add button has no question above it.
    const toQuestion = question && (talk || !before.open)
    const top = toQuestion
      ? body.scrollTop + question.getBoundingClientRect().top - body.getBoundingClientRect().top - 10
      : body.scrollHeight
    body.scrollTo({ top, behavior: 'smooth' })
  }, [turns.length, thinking, open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // A click anywhere off the widget closes the panel. pointerdown rather than
  // click, so a drag that starts outside also counts.
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // 1-9 picks a choice, the way the options card is numbered. Ignored while
  // the user is typing, so a dish called "7" can still be asked about.
  useEffect(() => {
    const last = turns[turns.length - 1]
    if (!open || thinking || !last?.options?.length) return undefined
    const onKey = (e) => {
      if (e.target === inputRef.current || e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (!n || n > last.options.length) return
      e.preventDefault()
      ask(last.options[n - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, thinking, turns]) // eslint-disable-line react-hooks/exhaustive-deps

  // Show a nudge, rest, then come back with the next one.
  useEffect(() => {
    if (open || tipsDone) return undefined
    const wait = setTimeout(() => {
      if (tipUp) { setTipUp(false); return }
      setTip((i) => (i + 1) % TIPS.length)
      setTipUp(true)
    }, tipUp ? TIP_SHOW : TIP_REST)
    return () => clearTimeout(wait)
  }, [open, tipUp, tip, tipsDone])

  // Ask the backend once whether it is on; remember the answer for the session.
  useEffect(() => {
    if (!open || server !== null) return
    let alive = true
    api.assistantStatus(token)
      .then((r) => {
        if (!alive) return
        setServer(Boolean(r?.enabled))
        if (r?.usage) setUsage(r.usage)
      })
      .catch(() => alive && setServer(false))
    return () => { alive = false }
  }, [open, server, token])

  const ask = async (text) => {
    const question = text.trim()
    if (!question || thinking) return
    // Saying so does the same as the Confirm order button.
    if (tray.all.length && /^(done|that'?s (all|it)|confirm( (my )?order)?|check ?out)[.!]*$/i.test(question)) {
      setDraft('')
      tray.confirm()
      return
    }
    setOwn(false)
    setOwnDraft('')
    setTurns((list) => [...list, { from: 'me', text: question }])
    setDraft('')

    const less = lessOfWhat(question)
    if (less) {
      setTurns((list) => [...list, ...replyTurns(askWhich(less, readOrder().rows))])
      return
    }

    if (isUnclearList(question)) {
      setTurns((list) => [...list, ...replyTurns(WHICH_LIST)])
      return
    }

    if (isReviewRequest(question) || isOrderQuestion(question)) {
      await tellOrders()
      return
    }

    if (server) {
      setThinking(true)
      try {
        const r = await api.assistantAsk(token, question)
        if (r?.usage) setUsage(r.usage)
        if (r?.text) {
          const said = settle(r)
          setTurns((list) => [...list, ...replyTurns(said)])
          return
        }
      } catch {
        // fall through to the local rules below
      } finally {
        setThinking(false)
      }
    }

    const reply = answer(question, { food_list, cartCount: getCartCount() })
    const said = settle(reply)
    setTurns((list) => [...list, ...replyTurns(said)])
  }

  // The order list as it stands, with how much of it is still to confirm.
  const readOrder = () => {
    const rows = orderRows(cartItems, food_list, tray.all)
    const picked = rows.reduce((sum, row) => sum + row.picked, 0)
    const pickedTotal = rows.reduce((sum, row) => sum + row.price * row.picked, 0)
    const onSlip = rows.reduce((sum, row) => sum + row.qty - row.picked, 0)
    return { rows, picked, pickedTotal, onSlip }
  }

  // Everything they have on the go: the order list, then each paid order with
  // where it is.
  const tellOrders = async () => {
    let paid = null
    if (token) {
      setThinking(true)
      try {
        const r = await api.userOrders(token)
        if (r?.success) paid = ordersToShow(r.data ?? [])
      } catch {
        // the picks and the slip can still be read out
      } finally {
        setThinking(false)
      }
    }
    const order = readOrder()
    const text = statusText({ ...order, paid, signedIn: Boolean(token) }, formatPrice)
    setTurns((list) => [...list, ...replyTurns({ text, rows: order.rows, orders: paid?.shown, options: OPENING.options })])
  }

  const viewList = () => {
    setTurns((list) => [...list, { from: 'me', text: 'Show my order list' }])
    tellOrders()
  }

  const add = (dish) => {
    tray.pick(dish, 1)
    setTurns((list) => [...list, { from: 'note', text: `Added ${dish.name} to your order list.` }])
  }

  // Puts an order message into effect and attaches the order list to the reply.
  const settle = (reply) => {
    if (!reply.proposal) return reply
    const { list, changes, taken, confirmed } = tray.apply([reply.proposal, reply.also].filter(Boolean))
    const rows = orderRows(getCartItems(), food_list, list, changes)

    if (reply.proposal.action === 'add' && !reply.also) return { text: reply.text, rows }

    const said = []
    const added = [...changes].filter(([, change]) => change > 0)
    if (added.length) said.push(`Added ${added.map(([id, change]) => `${change}x ${rows.find((row) => row._id === id)?.name}`).join(', ')}.`)
    if (taken.length) said.push(`Taken off: ${taken.map((i) => `${i.qty}x ${i.name} (${rows.find((row) => row._id === i._id)?.qty ?? 0} left)`).join(', ')}.`)
    if (confirmed.length) {
      const names = [...new Set(confirmed.map((i) => i.name ?? food_list.find((food) => food._id === i._id)?.name).filter(Boolean))]
      said.push(`${names.join(', ')} ${names.length > 1 ? 'are' : 'is'} already confirmed, so I cannot take ${names.length > 1 ? 'them' : 'it'} off or reduce ${names.length > 1 ? 'them' : 'it'}. I can add more.`)
    }
    return { text: said.join(' ') || 'That is not in your order.', rows: changes.size ? rows : undefined }
  }

  const toggle = (seed) => {
    setTipUp(false)
    setOpen((v) => !v)
    // Opening from one of Akari's nudges: that line becomes the first thing
    // she says, so there is something to answer. Only while the thread is
    // still untouched - a conversation in progress is never rewritten.
    if (!open) {
      if (seed && turns.length === 1) setTurns([{ from: 'bot', text: seed, options: OPENING.options }])
      setTimeout(() => inputRef.current?.focus(), 250)
    }
  }

  return (
    <div className={`asst${open ? ' is-open' : ''}`} ref={wrapRef}>
      {open && (
        <section className='asst-panel' role='dialog' aria-label='Kitchen helper'>
          <header className='asst-head'>
            <span className='asst-chef' aria-hidden='true'>板</span>
            <b lang='ja'>いらっしゃいませ</b>
            <small>Welcome to the counter · ask about any dish</small>
            <button type='button' className='asst-x' onClick={() => toggle()} aria-label='Close the kitchen helper'>
              <X size={16} aria-hidden='true' />
            </button>
          </header>

          <div className='asst-body' ref={bodyRef}>
            {turns.map((turn, i) => (
              <React.Fragment key={i}>
                {turn.from === 'list' ? (
                  <OrderList rows={turn.rows} />
                ) : turn.from === 'orders' ? (
                  <KitchenOrders orders={turn.orders} />
                ) : turn.from === 'note' ? (
                  <p className='asst-note'>{turn.text}</p>
                ) : (
                  <div className={`asst-row${turn.from === 'me' ? ' is-me' : ''}`}>
                    {turn.from === 'bot' && <span className='asst-av is-small' aria-hidden='true'>板</span>}
                    <div className='asst-bubble'>{turn.from === 'me' ? turn.text : <MessageText text={turn.text} />}</div>
                  </div>
                )}

                {turn.dishes && <DishList dishes={turn.dishes} picks={tray.all} onPick={tray.pick} disabled={tray.busy} />}

                {turn.dish && (
                  <div className='asst-dish'>
                    <img src={imageUrl(turn.dish.image)} alt='' loading='lazy' />
                    <span>
                      <b>{turn.dish.name} · {formatPrice(turn.dish.price)}</b>
                      <small>{turn.dish.category}</small>
                    </span>
                    <button type='button' onClick={() => add(turn.dish)}>
                      <Plus size={15} aria-hidden='true' /> Add
                    </button>
                  </div>
                )}

                {turn.options && i === turns.length - 1 && (
                  <div className='asst-picks'>
                    <p className='asst-picks-h'>Choose one<span>or write your own</span></p>
                    {turn.options.map((option, n) => (
                      <button key={option} type='button' onClick={() => ask(option)}>
                        <i aria-hidden='true'>{n + 1}</i>{option}
                      </button>
                    ))}
                    {own ? (
                      <form
                        className='asst-pick-own is-open'
                        onSubmit={(e) => { e.preventDefault(); const said = ownDraft; setOwn(false); setOwnDraft(''); ask(said) }}
                      >
                        <i aria-hidden='true'><Pencil size={13} /></i>
                        <input
                          autoFocus
                          value={ownDraft}
                          onChange={(e) => setOwnDraft(e.target.value)}
                          onBlur={() => { if (!ownDraft.trim()) setOwn(false) }}
                          onKeyDown={(e) => { if (e.key === 'Escape') { setOwn(false); setOwnDraft('') } }}
                          placeholder='Type your question…'
                          maxLength={300}
                          aria-label='Ask something else'
                        />
                        <button type='submit' aria-label='Send'><Send size={14} aria-hidden='true' /></button>
                      </form>
                    ) : (
                      <button type='button' className='asst-pick-own' onClick={() => setOwn(true)}>
                        <i aria-hidden='true'><Pencil size={13} /></i>Something else
                      </button>
                    )}
                  </div>
                )}

              </React.Fragment>
            ))}
            {thinking && (
              <div className='asst-row'>
                <span className='asst-av is-small' aria-hidden='true'>板</span>
                <p className='asst-bubble asst-typing' aria-label='Thinking'><i /><i /><i /></p>
              </div>
            )}
          </div>

          {/* The whole bar opens the order list; Clear and Confirm keep their own job. */}
          {tray.all.length > 0 && (
            <div className='asst-tray' onClick={(e) => { if (!e.target.closest('button')) viewList() }}>
              <button type='button' className='asst-tray-view' onClick={viewList}>
                <b>{tray.all.reduce((n, row) => n + row.qty, 0)} to confirm · {formatPrice(tray.all.reduce((n, row) => n + row.price * row.qty, 0))}</b>
                <small role={tray.error ? 'alert' : undefined}>{tray.error || `View order list${readOrder().onSlip ? ` · ${readOrder().onSlip} already on slip` : ''}`}</small>
              </button>
              <button type='button' onClick={tray.clear} disabled={tray.busy}>Clear</button>
              <button type='button' className='is-main' onClick={tray.confirm} disabled={tray.busy}>{tray.busy ? 'Saving…' : 'Confirm order'}</button>
            </div>
          )}

          <form className='asst-foot' onSubmit={(e) => { e.preventDefault(); ask(draft) }}>
            <div className='asst-ask'>
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder='Ask about the menu…'
                maxLength={300}
                aria-label='Ask the kitchen helper'
              />
              <button type='submit' aria-label='Send'><Send size={17} aria-hidden='true' /></button>
            </div>
            <p className='asst-use'>
              <span>Don't type card or password details · <a href='/privacy' target='_blank' rel='noreferrer'>Privacy</a></span>
              <UsageRing usage={usage} />
            </p>
          </form>
        </section>
      )}

      {!open && tipUp && !tipsDone && (
        <div
          className='asst-tip'
          key={tip}
          role='button'
          tabIndex={0}
          onClick={() => toggle(TIPS[tip])}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(TIPS[tip]) } }}
        >
          <b>Akari</b>
          {TIPS[tip]}
          <button
            type='button'
            onClick={(e) => { e.stopPropagation(); setTipUp(false); setTipsDone(true) }}
            aria-label='Hide these tips'
          >
            <X size={13} aria-hidden='true' />
          </button>
        </div>
      )}

      <button type='button' ref={lantern} className='asst-lantern' onClick={() => toggle()} aria-expanded={open} aria-label={open ? 'Close the kitchen helper' : 'Open the kitchen helper'}>
        <i className='asst-cord' aria-hidden='true' />
        <span lang='ja' aria-hidden='true'>灯</span>
      </button>
    </div>
  )
}

export default Assistant
