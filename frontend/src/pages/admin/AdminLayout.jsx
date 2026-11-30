
import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

import {
  Package,
  ShoppingBag,
  LayoutDashboard,
  LogOut,
  Home,
} from 'lucide-react'

import './Admin.css'

export default function AdminLayout() {
  const {
    isAuthenticated,
    isAdmin,
    logout,
    user,
    loading,
  } = useAuth()

  if (loading) {
    return (
      <div className="admin-denied">
        <p>Loading…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: { pathname: '/admin' } }}
        replace
      />
    )
  }

  if (!isAdmin) {
    return (
      <div className="admin-denied">
        <h2>Access denied</h2>
        <p>You need admin privileges to view this area.</p>
      </div>
    )
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Admin logout failed:', error.message)
    }
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="logo-icon">◆</span> Velvet Admin
        </div>

        <nav>
          <NavLink to="/admin" end>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink to="/admin/homepage">
            <Home size={18} />
            Home Page
          </NavLink>

          <NavLink to="/admin/products">
            <Package size={18} />
            Products
          </NavLink>

          <NavLink to="/admin/orders">
            <ShoppingBag size={18} />
            Orders
          </NavLink>
        </nav>

        <div className="admin-user">
          <span>{user?.full_name || user?.email}</span>

          <button onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
