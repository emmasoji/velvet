import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="logo">
            <span className="logo-icon">◆</span>
            <span className="logo-text">VELVET RIDE</span>
          </Link>
          <p>
            Designing pleasure products for curious minds and confident lovers.
            Body-safe. Discreet. Unapologetic.
          </p>
          <div className="newsletter">
            <p>Get 15% off your first order</p>
            <form onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email" />
              <button type="submit">→</button>
            </form>
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/shop">All Products</Link>
          <Link to="/shop?cat=vibrators">Vibrators</Link>
          <Link to="/shop?cat=couples">Couples</Link>
          <Link to="/shop?cat=wands">Wands</Link>
          <Link to="/shop?cat=accessories">Accessories</Link>
        </div>

        <div className="footer-col">
          <h4>Help</h4>
          <a href="#">Shipping & Returns</a>
          <a href="#">Discreet Packaging</a>
          <a href="#">FAQs</a>
          <a href="#">Contact Us</a>
          <a href="#">Size Guides</a>
        </div>

        <div className="footer-col">
          <h4>About</h4>
          <a href="#">Our Story</a>
          <a href="#">Materials & Safety</a>
          <a href="#">Sustainability</a>
          <a href="#">Reviews</a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2026 Velvet Ride. All rights reserved.</p>
          <div className="footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
