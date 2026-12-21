import React, { useContext, useEffect, useRef, useState } from 'react'
import { Plus, Send, X } from 'lucide-react'
import { StoreContext, StoreActionsContext } from '../../context/StoreContext'
import { imageUrl } from '../../services/api'
import { formatPrice } from '../../utils/format'
import { OPENING, answer } from './assistantReplies'
import './Assistant.css'

const FIRST = [{ from: 'bot', text: OPENING.text, options: OPENING.options }]

// The kitchen helper: a lantern bottom-left that opens a chat panel above
// itself. Answers come from the menu for now; the Claude backend arrives in
// Phase 3 (context/ai-assistant-plan.md), and only this file's `reply` changes.
const Assistant = () => {
  const { food_list, getCartCount } = useContext(StoreContext)
  const { addToCart } = useContext(StoreActionsContext)
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState(FIRST)
  const [draft, setDraft] = useState('')
  const [tipShown, setTipShown] = useState(true)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' })
  }, [turns, open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const ask = (text) => {
    const question = text.trim()
    if (!question) return
    const reply = answer(question, { food_list, cartCount: getCartCount() })
    setTurns((list) => [...list, { from: 'me', text: question }, { from: 'bot', ...reply }])
    setDraft('')
  }

  const add = (dish) => {
    addToCart(dish._id)
    setTurns((list) => [...list, { from: 'note', text: `Added ${dish.name} to your order slip.` }])
  }

  const toggle = () => {
    setTipShown(false)
    setOpen((v) => !v)
    if (!open) setTimeout(() => inputRef.current?.focus(), 250)
  }

  return (
    <div className={`asst${open ? ' is-open' : ''}`}>
      {open && (
        <section className='asst-panel' role='dialog' aria-label='Kitchen helper'>
          <header className='asst-head'>
            <span className='asst-av' aria-hidden='true'>板</span>
            <div>
              <b>Kitchen helper</b>
              <small>Ask about the menu or a dish</small>
            </div>
            <button type='button' className='asst-x' onClick={toggle} aria-label='Close the kitchen helper'>
              <X size={16} aria-hidden='true' />
            </button>
            <i className='asst-noren' aria-hidden='true' />
          </header>

          <div className='asst-body' ref={bodyRef}>
            {turns.map((turn, i) => (
              <React.Fragment key={i}>
                {turn.from === 'note' ? (
                  <p className='asst-note'>{turn.text}</p>
                ) : (
                  <div className={`asst-row${turn.from === 'me' ? ' is-me' : ''}`}>
                    {turn.from === 'bot' && <span className='asst-av is-small' aria-hidden='true'>板</span>}
                    <p className='asst-bubble'>{turn.text}</p>
                  </div>
                )}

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
                  <div className='asst-options'>
                    {turn.options.map((option) => (
                      <button key={option} type='button' onClick={() => ask(option)}>{option}</button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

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
            <p className='asst-use'>Answers come from what the kitchen has listed</p>
          </form>
        </section>
      )}

      {!open && tipShown && (
        <p className='asst-tip'>
          <b>Akari</b>
          Hungry? I can tell you what is in any dish.
          <button type='button' onClick={() => setTipShown(false)} aria-label='Hide this tip'>
            <X size={13} aria-hidden='true' />
          </button>
        </p>
      )}

      <button type='button' className='asst-lantern' onClick={toggle} aria-expanded={open} aria-label={open ? 'Close the kitchen helper' : 'Open the kitchen helper'}>
        <i className='asst-cord' aria-hidden='true' />
        <span lang='ja' aria-hidden='true'>灯</span>
      </button>
    </div>
  )
}

export default Assistant
