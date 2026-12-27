
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'

import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/Login'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'

import CustomerLogin from './pages/CustomerLogin'
import CustomerRegister from './pages/CustomerRegister'
import CustomerAccount from './pages/CustomerAccount'

import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders from './pages/admin/AdminOrders'
import AdminHomepage from './pages/admin/AdminHomepage'

import { useAuth } from './context/AuthContext'
import './App.css'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function CustomerRoute({ children }) {
  const { loading, isAuthenticated, isCustomer } = useAuth()

  if (loading) {
    return <div className="home-loading">Loading account…</div>
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/account/login"
        state={{ from: { pathname: '/account' } }}
        replace
      />
    )
  }

  if (!isCustomer) {
    return <Navigate to="/admin" replace />
  }

  return children
}

function StorefrontLayout() {
  const location = useLocation()
  const isProductDetail = location.pathname.startsWith('/product/')

  return (
    <>
      <ScrollToTop />

      {!isProductDetail && (
        <>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <Navbar />
        </>
      )}

      <main
        id="main-content"
        className={isProductDetail ? 'product-fullscreen-main' : ''}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />

          <Route
            path="/login"
            element={<Navigate to="/admin/login" replace />}
          />

          <Route path="/account/login" element={<CustomerLogin />} />
          <Route path="/account/register" element={<CustomerRegister />} />

          <Route
            path="/account"
            element={
              <CustomerRoute>
                <CustomerAccount />
              </CustomerRoute>
            }
          />

          <Route
            path="/register"
            element={<Navigate to="/account/register" replace />}
          />

          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {!isProductDetail && <Footer />}

      <CartDrawer />
    </>
  )
}

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/admin/login" element={<Login />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="homepage" element={<AdminHomepage />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        <Route path="*" element={<StorefrontLayout />} />
      </Routes>
    </div>
  )
}

export default App
