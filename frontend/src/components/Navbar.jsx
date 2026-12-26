
import { Link } from 'react-router-dom'
import { Search, ShoppingBag, Menu, X, User } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useBranding } from '../lib/useBranding'
import TrackOrderModal from './TrackOrderModal'
import './Navbar.css'

export default function Navbar() {
  const { totalItems, openCart } = useCart()
  const { isCustomer } = useAuth()
  const branding = useBranding()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [trackOpen, setTrackOpen] = useState(false)

  const accountPath = isCustomer ? '/account' : '/account/login'

  const closeMobileMenu = () => setMobileOpen(false)

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="logo" style={{ width: "60px" }} onClick={closeMobileMenu}>
            {branding.logoUrl ? (
              <img
                className="logo-image"
                src={branding.logoUrl}
                alt="Ovelle"
                style={{ width: `${branding.logoWidth}px` }}
              />
            ) : (
              <span className="logo-text">ovelle</span>
            )}
          </Link>

          <nav className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            <Link to="/shop" onClick={closeMobileMenu}>
              Shop All
            </Link>

            <Link to="/shop?cat=vibrators" onClick={closeMobileMenu}>
              Vibrators
            </Link>

            <Link to="/shop?cat=couples" onClick={closeMobileMenu}>
              Couples
            </Link>

            <Link to="/shop?cat=wands" onClick={closeMobileMenu}>
              Wands
            </Link>

            <Link to="/shop?cat=accessories" onClick={closeMobileMenu}>
              Accessories
            </Link>

            <button
              className="nav-track-btn"
              onClick={() => {
                setTrackOpen(true)
                closeMobileMenu()
              }}
            >
              Track Order
            </button>
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" aria-label="Search">
              <Search size={20} />
            </button>

            <Link
              to={accountPath}
              className="icon-btn"
              aria-label={isCustomer ? 'My account' : 'Customer sign in'}
              title={isCustomer ? 'My account' : 'Customer sign in'}
              onClick={closeMobileMenu}
            >
              <User size={20} />
            </Link>

            <button
              className="icon-btn cart-btn"
              onClick={openCart}
              aria-label="Cart"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="cart-count">{totalItems}</span>
              )}
            </button>

            <button
              className="icon-btn mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <TrackOrderModal
        isOpen={trackOpen}
        onClose={() => setTrackOpen(false)}
      />
    </>
  )
}
