// App-wide settings. Keep DELIVERY_FEE and CURRENCY in step with the backend
// (backend/controllers/orderController.js charges in PHP with a ₱25 fee).

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export const CURRENCY_SYMBOL = '₱'
export const DELIVERY_FEE = 25
export const MAX_ITEM_QUANTITY = 99

// Portfolio demo: payments run in Stripe test mode (no real money). Shows the
// test-card banner on the delivery page and fills in a sample address for
// guests. Set VITE_DEMO_MODE=false to turn it off for a real shop.
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false'
export const STRIPE_TEST_CARD = '4242 4242 4242 4242'
// What to type on Stripe's test checkout page: [label, shown, copied].
export const STRIPE_TEST_DETAILS = [
  ['Card number', STRIPE_TEST_CARD, '4242424242424242'],
  ['Expiry (MM / YY)', '12 / 34', '1234'],
  ['CVC', '123', '123'],
  ['Cardholder name', 'Demo Guest', 'Demo Guest'],
  ['ZIP / postal code', '1200', '1200'],
]
export const DEMO_ADDRESS = {
  firstName: 'Demo',
  lastName: 'Guest',
  email: 'guest@example.com', // example.com is reserved for demos, and Stripe accepts it
  street: '123 Sakura Street',
  city: 'Makati',
  province: 'Metro Manila',
  zipcode: '1200',
  country: 'Philippines',
  phone: '09171234567',
}
