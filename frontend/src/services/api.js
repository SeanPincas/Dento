import axios from 'axios'
import { API_URL } from '../config'

// Every call to the Dento backend lives here, so components never build URLs
// or auth headers themselves. Each function resolves to the response body.

const http = axios.create({ baseURL: API_URL })
const withToken = (token) => ({ headers: { token } })
const withAdmin = (adminToken) => ({ headers: { admintoken: adminToken } })
const body = (request) => request.then((response) => response.data)

export const imageUrl = (fileName) => `${API_URL}/images/${fileName}`

export const api = {
  // Menu
  listFood: () => body(http.get('/api/food/list')),
  ingredientTable: () => body(http.get('/api/food/ingredients')),

  // Account
  login: (credentials) => body(http.post('/api/user/login', credentials)),
  register: (details) => body(http.post('/api/user/register', details)),
  // Throwaway guest account ("Continue as Guest").
  guest: () => body(http.post('/api/user/guest')),
  profile: (token) => body(http.post('/api/user/me', {}, withToken(token))),

  // Cart (signed-in users)
  getCart: (token) => body(http.post('/api/cart/get', {}, withToken(token))),
  addToCart: (token, itemId) => body(http.post('/api/cart/add', { itemId }, withToken(token))),
  removeFromCart: (token, itemId) => body(http.post('/api/cart/remove', { itemId }, withToken(token))),
  setCartQuantity: (token, itemId, quantity) =>
    body(http.post('/api/cart/set', { itemId, quantity }, withToken(token))),

  // Orders
  placeOrder: (token, order) => body(http.post('/api/order/place', order, withToken(token))),
  verifyPayment: (success, orderId) => body(http.post('/api/order/verify', { success, orderId })),
  userOrders: (token) => body(http.post('/api/order/userorders', {}, withToken(token))),

  // Admin (/admin): sign in with the server's admin email and password, then manage
  // dishes and orders with the admin token.
  adminLogin: (email, password) => body(http.post('/api/admin/login', { email, password })),
  assistantStatus: (token) => body(http.get('/api/assistant/status', token ? { headers: { token } } : undefined)),
  assistantAsk: (token, message) => body(http.post('/api/assistant', { message }, token ? { headers: { token } } : undefined)),
  // Dishes from an order confirmed in the chat. The chat only ever adds.
  assistantConfirm: (token, items) => body(http.post('/api/assistant/confirm', { items }, { headers: { token } })),
  addFood: (adminToken, formData) => body(http.post('/api/food/add', formData, withAdmin(adminToken))),
  updateFood: (adminToken, formData) => body(http.post('/api/food/update', formData, withAdmin(adminToken))),
  removeFood: (adminToken, id) => body(http.post('/api/food/remove', { id }, withAdmin(adminToken))),
  allOrders: (adminToken) => body(http.post('/api/order/list', {}, withAdmin(adminToken))),
  setOrderStatus: (adminToken, orderId, status) =>
    body(http.post('/api/order/status', { orderId, status }, withAdmin(adminToken))),
}
