import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import './OrderSuccess.css'

export default function OrderSuccess() {
  const [params] = useSearchParams()
  const orderNumber = params.get('order') || 'VR-XXXXX'

  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">
          <CheckCircle size={48} />
        </div>
        <h1>Thank you!</h1>
        <p className="success-msg">
          Your order has been placed successfully. You’ll receive a confirmation email shortly.
        </p>
        <div className="order-number">
          Order number: <strong>{orderNumber}</strong>
        </div>
        <p className="success-note">
          We ship in plain, unmarked packaging. Use the order number + email to track your order anytime.
        </p>
        <div className="success-actions">
          <Link to="/shop" className="btn btn-primary">
            Continue shopping
          </Link>
          <Link to="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
} 
