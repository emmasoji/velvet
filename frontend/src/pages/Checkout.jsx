import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import './Checkout.css'

// Flutterwave public key – replace with your real test/live key via env
const FLW_PUBLIC_KEY = import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY || 'FLWPUBK_TEST-xxxxxxxx'

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal: '',
    country: 'Nigeria',
    notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (items.length === 0) {
      navigate('/shop')
    }
  }, [items, navigate])

  const shipping = totalPrice >= 60 ? 0 : 8
  const total = totalPrice + shipping

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const generateOrderNumber = () => {
    return `VR-${Math.floor(10000 + Math.random() * 90000)}`
  }

  const handleFlutterwavePayment = () => {
    if (!form.email || !form.full_name || !form.phone || !form.address) {
      setError('Please fill in all required fields')
      return
    }
    setError('')
    setLoading(true)

    const orderNumber = generateOrderNumber()

    // Load Flutterwave checkout script if needed
    const payWithFlutterwave = () => {
      if (!window.FlutterwaveCheckout) {
        setError('Payment library not loaded. Please refresh.')
        setLoading(false)
        return
      }

      window.FlutterwaveCheckout({
        public_key: FLW_PUBLIC_KEY,
        tx_ref: `${orderNumber}-${Date.now()}`,
        amount: total,
        currency: 'NGN', // or USD / your preferred currency
        payment_options: 'card,banktransfer,ussd,account',
        customer: {
          email: form.email,
          phone_number: form.phone,
          name: form.full_name,
        },
        customizations: {
          title: 'Velvet Ride',
          description: `Order ${orderNumber}`,
          logo: '', // optional logo URL
        },
        meta: {
          order_number: orderNumber,
          user_id: user?.id || 'guest',
        },
        callback: (response) => {
          // On success – in production verify on backend
          if (response.status === 'successful' || response.status === 'completed') {
            // Store order locally for demo tracking
            const order = {
              order_number: orderNumber,
              email: form.email,
              full_name: form.full_name,
              phone: form.phone,
              status: 'paid',
              payment_status: 'successful',
              payment_ref: response.transaction_id || response.flw_ref,
              total,
              shipping_fee: shipping,
              items: items.map((i) => ({
                product_name: i.name,
                quantity: i.quantity,
                unit_price: i.price,
                line_total: i.price * i.quantity,
              })),
              created_at: new Date().toISOString(),
              tracking_code: `TRK${Math.floor(100000 + Math.random() * 900000)}`,
            }
            const existing = JSON.parse(localStorage.getItem('velvet-orders') || '[]')
            existing.push(order)
            localStorage.setItem('velvet-orders', JSON.stringify(existing))

            clearCart()
            setLoading(false)
            navigate(`/order-success?order=${orderNumber}`)
          } else {
            setError('Payment was not completed. Please try again.')
            setLoading(false)
          }
        },
        onclose: () => {
          setLoading(false)
        },
      })
    }

    if (window.FlutterwaveCheckout) {
      payWithFlutterwave()
    } else {
      const script = document.createElement('script')
      script.src = 'https://checkout.flutterwave.com/v3.js'
      script.async = true
      script.onload = payWithFlutterwave
      script.onerror = () => {
        setError('Failed to load payment provider')
        setLoading(false)
      }
      document.body.appendChild(script)
    }
  }

  if (items.length === 0) return null

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="section-title">Checkout</h1>
        <p className="checkout-sub">Discreet packaging · Secure payment via Flutterwave</p>

        <div className="checkout-grid">
          <div className="checkout-form-wrap">
            {!isAuthenticated && (
              <div className="guest-note">
                Checking out as guest.{' '}
                <Link to="/login">Sign in</Link> for faster checkout & order history.
              </div>
            )}

            {error && <div className="checkout-error">{error}</div>}

            <form className="checkout-form" onSubmit={(e) => e.preventDefault()}>
              <h3>Contact</h3>
              <div className="form-row">
                <label>
                  Full name *
                  <input name="full_name" value={form.full_name} onChange={handleChange} required />
                </label>
                <label>
                  Email *
                  <input type="email" name="email" value={form.email} onChange={handleChange} required />
                </label>
              </div>
              <label>
                Phone *
                <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+234..." />
              </label>

              <h3>Shipping address</h3>
              <label>
                Street address *
                <input name="address" value={form.address} onChange={handleChange} required />
              </label>
              <div className="form-row">
                <label>
                  City *
                  <input name="city" value={form.city} onChange={handleChange} required />
                </label>
                <label>
                  State / Region
                  <input name="state" value={form.state} onChange={handleChange} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Postal code
                  <input name="postal" value={form.postal} onChange={handleChange} />
                </label>
                <label>
                  Country
                  <input name="country" value={form.country} onChange={handleChange} />
                </label>
              </div>
              <label>
                Order notes (optional)
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} />
              </label>
            </form>
          </div>

          <div className="checkout-summary">
            <h3>Order summary</h3>
            <ul className="summary-items">
              {items.map((item) => (
                <li key={item.id}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="summary-line">
              <span>Subtotal</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <p className="summary-note">
              Free discreet shipping on orders over $60. Plain packaging, no logos.
            </p>
            <button
              className="btn btn-primary checkout-pay-btn"
              onClick={handleFlutterwavePayment}
              disabled={loading}
            >
              {loading ? 'Processing…' : 'Pay with Flutterwave'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
