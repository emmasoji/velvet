
import { Routes, Route, Navigate } from 'react-router-dom'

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

// Protect customer-only routes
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

function App() {
  return (
    <div className="app">
      <Routes>
        {/* ADMIN LOGIN */}
        <Route path="/admin/login" element={<Login />} />

        {/* ADMIN DASHBOARD */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="homepage" element={<AdminHomepage />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        {/* STOREFRONT */}
        <Route
          path="*"
          element={
            <>
              <a href="#main-content" className="skip-link">
                Skip to content
              </a>

              <Navbar />

              <main id="main-content">
                <Routes>
                  {/* Public pages */}
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route path="/product/:id" element={<ProductDetail />} />

                  {/* Legacy admin login URL */}
                  <Route
                    path="/login"
                    element={<Navigate to="/admin/login" replace />}
                  />

                  {/* Customer authentication */}
                  <Route
                    path="/account/login"
                    element={<CustomerLogin />}
                  />

                  <Route
                    path="/account/register"
                    element={<CustomerRegister />}
                  />

                  {/* Customer account */}
                  <Route
                    path="/account"
                    element={
                      <CustomerRoute>
                        <CustomerAccount />
                      </CustomerRoute>
                    }
                  />

                  {/* Legacy registration URL */}
                  <Route
                    path="/register"
                    element={
                      <Navigate to="/account/register" replace />
                    }
                  />

                  {/* Checkout */}
                  <Route path="/checkout" element={<Checkout />} />

                  <Route
                    path="/order-success"
                    element={<OrderSuccess />}
                  />

                  {/* Unknown storefront route */}
                  <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                  />
                </Routes>
              </main>

              <Footer />
              <CartDrawer />
            </>
          }
        />
      </Routes>
    </div>
  )
}

export default App
