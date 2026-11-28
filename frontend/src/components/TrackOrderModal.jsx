import { useState } from 'react'
import { X, Package, Search } from 'lucide-react'
import './TrackOrderModal.css'

export default function TrackOrderModal({ isOpen, onClose }) {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleTrack = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    // Demo: look up in localStorage first
    // Production: call supabase.rpc('track_order', { p_order_number, p_email })
    try {
      await new Promise((r) => setTimeout(r, 600))
      const orders = JSON.parse(localStorage.getItem('velvet-orders') || '[]')
      const found = orders.find(
        (o) =>
          o.order_number.toLowerCase() === orderNumber.trim().toLowerCase() &&
          o.email.toLowerCase() === email.trim().toLowerCase()
      )

      if (!found) {
        setError('Order not found. Check the order number and email.')
      } else {
        setResult(found)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const statusLabel = {
    pending: 'Pending payment',
    paid: 'Paid – processing',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
  }

  return (
    <div className="track-overlay" onClick={onClose}>
      <div className="track-modal" onClick={(e) => e.stopPropagation()}>
        <div className="track-header">
          <h2>
            <Package size={22} /> Track your order
          </h2>
          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleTrack} className="track-form">
          <label>
            Order number
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="VR-48291"
              required
            />
          </label>
          <label>
            Email used at checkout
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          {error && <div className="track-error">{error}</div>}
          <button type="submit" className="btn btn-primary track-btn" disabled={loading}>
            <Search size={16} />
            {loading ? 'Searching…' : 'Track order'}
          </button>
        </form>

        {result && (
          <div className="track-result">
            <div className="track-status">
              <span className={`status-pill status-${result.status}`}>
                {statusLabel[result.status] || result.status}
              </span>
              {result.tracking_code && (
                <span className="tracking-code">Tracking: {result.tracking_code}</span>
              )}
            </div>
            <div className="track-meta">
              <div>
                <small>Order</small>
                <strong>{result.order_number}</strong>
              </div>
              <div>
                <small>Total</small>
                <strong>${Number(result.total).toFixed(2)}</strong>
              </div>
              <div>
                <small>Placed</small>
                <strong>{new Date(result.created_at).toLocaleDateString()}</strong>
              </div>
            </div>
            {result.items?.length > 0 && (
              <ul className="track-items">
                {result.items.map((item, idx) => (
                  <li key={idx}>
                    {item.product_name} × {item.quantity}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
