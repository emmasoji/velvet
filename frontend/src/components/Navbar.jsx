import { Link } from 'react-router-dom'
import { Search, ShoppingBag, Menu, X, User } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import TrackOrderModal from './TrackOrderModal'
import './Navbar.css'

export default function Navbar() {
  const { totalItems, openCart } = useCart()
  const { isAuthenticated, user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [trackOpen, setTrackOpen] = useState(false)

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">◆</span>
            <span className="logo-text">VELVET RIDE</span>
          </Link>

          <nav className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            <Link to="/shop" onClick={() => setMobileOpen(false)}>Shop All</Link>
            <Link to="/shop?cat=vibrators" onClick={() => setMobileOpen(false)}>Vibrators</Link>
            <Link to="/shop?cat=couples" onClick={() => setMobileOpen(false)}>Couples</Link>
            <Link to="/shop?cat=wands" onClick={() => setMobileOpen(false)}>Wands</Link>
            <Link to="/shop?cat=accessories" onClick={() => setMobileOpen(false)}>Accessories</Link>
            <button
              className="nav-track-btn"
              onClick={() => {
                setTrackOpen(true)
                setMobileOpen(false)
              }}
            >
              Track Order
            </button>
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" aria-label="Search">
              <Search size={20} />
            </button>
            {isAuthenticated ? (
              <div className="nav-user">
                <button className="icon-btn" onClick={logout} title="Logout">
                  <User size={20} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="icon-btn" aria-label="Login">
                <User size={20} />
              </Link>
            )}
            <button className="icon-btn cart-btn" onClick={openCart} aria-label="Cart">
              <ShoppingBag size={20} />
              {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
            </button>
            <button
              className="icon-btn mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
      <TrackOrderModal isOpen={trackOpen} onClose={() => setTrackOpen(false)} />
    </>
  )
}
