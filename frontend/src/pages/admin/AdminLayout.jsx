import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Package, ShoppingBag, LayoutDashboard, LogOut } from 'lucide-react'
import './Admin.css'

export default function AdminLayout() {
  const { isAuthenticated, isAdmin, logout, user, loading } = useAuth()

  // Wait until session is restored from localStorage before redirecting
  if (loading) {
    return (
      <div className="admin-denied">
        <p>Loading…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: { pathname: '/admin' } }} replace />
  }
  if (!isAdmin) {
    return (
      <div className="admin-denied">
        <h2>Access denied</h2>
        <p>You need admin privileges to view this area.</p>
      </div>
    )
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="logo-icon">◆</span> Velvet Admin
        </div>
        <nav>
          <NavLink to="/admin" end>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin/products">
            <Package size={18} /> Products
          </NavLink>
          <NavLink to="/admin/orders">
            <ShoppingBag size={18} /> Orders
          </NavLink>
        </nav>
        <div className="admin-user">
          <span>{user?.full_name || user?.email}</span>
          <button onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
