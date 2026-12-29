import { useState } from 'react'
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Package,
  ShoppingBag,
  LayoutDashboard,
  LogOut,
  Settings,
  ChevronDown,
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

  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()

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
    setProfileOpen(false)
    try {
      await logout()
    } catch (error) {
      console.error('Admin logout failed:', error.message)
    }
  }

  const pageTitles = {
    '/admin': 'Dashboard',
    '/admin/products': 'Products',
    '/admin/orders': 'Orders',
    '/admin/homepage': 'Settings',
  }

  const pageTitle = pageTitles[location.pathname] || 'Dashboard'
  const adminName = user?.full_name || 'Administrator'
  const adminEmail = user?.email || ''
  const initials = adminName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">O</span>
          <span>OVELLE</span>
        </div>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-navigation">
          <NavLink to="/admin" end>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin/products">
            <Package size={18} />
            <span>Products</span>
          </NavLink>

          <NavLink to="/admin/orders">
            <ShoppingBag size={18} />
            <span>Orders</span>
          </NavLink>

          <NavLink to="/admin/homepage">
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <span>OVELLE ADMIN</span>
          <small>Store management</small>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-heading">
            <span className="admin-topbar-eyebrow">OVELLE / ADMIN</span>
            <h1>{pageTitle}</h1>
          </div>

          <div className="admin-profile-wrap">
            <button
              type="button"
              className="admin-profile-trigger"
              aria-expanded={profileOpen}
              aria-haspopup="true"
              onClick={() => setProfileOpen((open) => !open)}
            >
              <span className="admin-avatar">{initials || 'A'}</span>
              <span className="admin-profile-details">
                <strong title={adminName}>{adminName}</strong>
                {adminEmail && (
                  <small title={adminEmail}>{adminEmail}</small>
                )}
              </span>
              <ChevronDown
                size={16}
                className={profileOpen ? 'is-open' : ''}
              />
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  className="admin-dropdown-backdrop"
                  aria-label="Close profile menu"
                  onClick={() => setProfileOpen(false)}
                />
                <div className="admin-profile-dropdown">
                  <div className="admin-dropdown-identity">
                    <strong title={adminName}>{adminName}</strong>
                    {adminEmail && <small title={adminEmail}>{adminEmail}</small>}
                  </div>
                  <button type="button" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
