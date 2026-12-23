import React, { Suspense, lazy, useContext } from 'react'
import Navbar from './components/Navbar/Navbar'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home/Home'
import Cart from './pages/Cart/Cart'
import PlaceOrder from './pages/PlaceOrder/PlaceOrder'
import Footer from './components/Footer/Footer'
import LegalPage from './pages/Legal/LegalPage'
import { PRIVACY, TERMS } from './pages/Legal/legalContent'
import LoginPopup from './components/LoginPopup/LoginPopup'
import Verify from './pages/Verify/Verify'
import Orders from './pages/Orders/Orders'
import FloatingScrollbar from './components/ui/FloatingScrollbar/FloatingScrollbar'
import BottomNav from './components/BottomNav/BottomNav'
import Assistant from './components/Assistant/Assistant'
import OrderSheet from './components/OrderSheet/OrderSheet'
import SearchPopup from './components/SearchPopup/SearchPopup'
import { StoreContext } from './context/StoreContext'
import ScrollToTop from './components/ScrollToTop/ScrollToTop'

// The admin (/admin) is a separate bundle, downloaded only when opened.
const AdminApp = lazy(() => import('./admin/AdminApp'))

const App = () => {

  const { showLogin, setShowLogin, showSearch, setShowSearch } = useContext(StoreContext)
  const { pathname } = useLocation()

  // /admin has its own layout, without the shop's navbar, footer and bottom nav.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <>
        <ScrollToTop />
        <Suspense fallback={<p className='admin-loading'>Loading admin…</p>}>
          <Routes>
            <Route path='/admin/*' element={<AdminApp />} />
          </Routes>
        </Suspense>
      </>
    )
  }

  return (
    <>
      {showSearch && <SearchPopup setShowSearch={setShowSearch} />}
      {/* After search, so it opens on top when adding from the search pop-up. */}
      {showLogin && <LoginPopup setShowLogin={setShowLogin} />}
      <ScrollToTop />
      <div className='app'>
        <Navbar setShowLogin={setShowLogin} />
        <Routes>
          < Route path='/' element={<Home />} />
          {/* The order slip is the cart; /cart only redirects to it. */}
          < Route path='/cart' element={<Cart />} />
          < Route path='/order' element={<PlaceOrder />} />
          < Route path='/verify' element={<Verify />} />
          < Route path='/orders' element={<Orders />} />
          < Route path='/privacy' element={<LegalPage page={PRIVACY} />} />
          < Route path='/terms' element={<LegalPage page={TERMS} />} />
        </Routes>
      </div>
      <Footer />
      <FloatingScrollbar />
      <OrderSheet />
      <BottomNav />
      <Assistant />
    </>
  )
}

export default App