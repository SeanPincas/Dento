import React, { useContext, useEffect, useState } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../context/StoreContext'
import { useNavigate } from 'react-router-dom'
import { DEMO_ADDRESS, DEMO_MODE, STRIPE_TEST_DETAILS } from '../../config'
import { api } from '../../services/api'
import OrderTray from '../../components/OrderTray/OrderTray'

const EMPTY_ADDRESS = {
  firstName: '',
  lastName: '',
  email: '',
  street: '',
  city: '',
  province: '',
  zipcode: '',
  country: '',
  phone: '',
}

// [field, placeholder, input type] in rows; two fields in a row sit side by side.
const ADDRESS_ROWS = [
  [['firstName', 'First Name'], ['lastName', 'Last Name']],
  [['email', 'Email Address', 'email']],
  [['street', 'Street']],
  [['city', 'City'], ['province', 'Province']],
  [['zipcode', 'Zip code'], ['country', 'Country']],
  [['phone', 'Phone Number', 'tel']],
]

const PlaceOrder = () => {

  const { getTotalCartAmount, getOrderTotal, token, isGuest, food_list, cartItems, setShowLogin } = useContext(StoreContext)
  // Guests on the demo get a sample address, so they can go straight to Stripe.
  const [data, setData] = useState(DEMO_MODE && isGuest ? DEMO_ADDRESS : EMPTY_ADDRESS)
  const [paying, setPaying] = useState(false)
  const [copied, setCopied] = useState(null) // label of the value just copied
  const navigate = useNavigate()

  const onChangeHandler = (event) => {
    const { name, value } = event.target
    setData((prev) => ({ ...prev, [name]: value }))
  }

  const placeOrder = async (event) => {
    event.preventDefault()
    if (paying) return
    setPaying(true)

    const items = food_list
      .filter((item) => cartItems[item._id] > 0)
      .map((item) => ({ ...item, quantity: cartItems[item._id] }))

    try {
      const response = await api.placeOrder(token, { address: data, items, amount: getOrderTotal() })
      if (response.success) {
        window.location.href = response.session_url // Stripe Checkout
        return
      }
      alert('Error placing order. Please try again.')
    } catch (error) {
      console.error('Order placement error:', error)
      alert('Error placing order. Please try again.')
    }
    setPaying(false)
  }

  const copyValue = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      setTimeout(() => setCopied((current) => (current === label ? null : current)), 1800)
    } catch {
      // Clipboard blocked: the value is on screen to type.
    }
  }

  // Checkout needs a signed-in user and something on the slip. The saved
  // sign-in and the menu load after the first render, so wait for them.
  useEffect(() => {
    if (!token && !localStorage.getItem('token')) {
      navigate('/')
      setShowLogin(true)
    } else if (food_list.length > 0 && getTotalCartAmount() === 0) {
      navigate('/')
    }
  }, [token, food_list.length, cartItems])

  const field = ([name, placeholder, type = 'text']) => (
    <input key={name} required name={name} onChange={onChangeHandler} value={data[name]} type={type} placeholder={placeholder} aria-label={placeholder} />
  )

  return (
    <form onSubmit={placeOrder} className='place-order'>
      <div className='place-order-left'>
        {DEMO_MODE && (
          <div className='demo-banner' role='note'>
            <p className='demo-banner-title'>Demo checkout: no real payments</p>
            <p>Payments run in Stripe <b>test mode</b>, so no money moves. On Stripe's page, type these:</p>
            <dl className='demo-banner-details'>
              {STRIPE_TEST_DETAILS.map(([label, shown, value]) => (
                <div key={label} className='demo-banner-row'>
                  <dt>{label}</dt>
                  <dd>
                    <code>{shown}</code>
                    <button type='button' onClick={() => copyValue(label, value)} aria-label={`Copy ${label}`}>
                      {copied === label ? 'Copied' : 'Copy'}
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
            <p className='demo-banner-small'>Any future date and any 3-digit CVC also work. Leave the country as it is.</p>
          </div>
        )}
        <p className='title'>Delivery Information</p>
        {DEMO_MODE && isGuest && <p className='demo-prefilled'>We filled in a sample address for you. Change anything you like.</p>}
        {ADDRESS_ROWS.map((row) =>
          row.length > 1
            ? <div key={row[0][0]} className='multi-fields'>{row.map(field)}</div>
            : field(row[0])
        )}
      </div>

      <div className='place-order-right'>
        {/* The stamped slip, read-only: what is being paid for. */}
        <OrderTray readOnly />
        <button type='submit' className='place-order-pay' disabled={paying}>
          {paying ? 'Opening Stripe…' : 'Proceed to payment'}
        </button>
      </div>
    </form>
  )
}

export default PlaceOrder
