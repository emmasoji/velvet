
import { Link, useNavigate } from 'react-router-dom'
import { User, ShoppingBag, MapPin, LogOut, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './CustomerAccount.css'

export default function CustomerAccount() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/account/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error.message)
    }
  }

  return (
    <div className="customer-account">
      <div className="account-container">
        <div className="account-heading">
          <div>
            <span className="account-eyebrow">YOUR VELVET RIDE ACCOUNT</span>
            <h1>Welcome{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ' back'}</h1>
            <p>Manage your account and keep track of your shopping.</p>
          </div>

          <button className="account-logout" onClick={handleLogout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>

        <div className="account-grid">
          <section className="account-panel account-profile">
            <div className="account-panel-heading">
              <User size={19} />
              <h2>Personal information</h2>
            </div>

            <div className="account-avatar">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Your profile" />
              ) : (
                <span>
                  {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>

            <div className="account-detail">
              <span>Full name</span>
              <strong>{user?.full_name || 'Not provided'}</strong>
            </div>

            <div className="account-detail">
              <span>Email address</span>
              <strong>{user?.email || 'Not available'}</strong>
            </div>

            <div className="account-detail">
              <span>Phone number</span>
              <strong>{user?.phone || 'Not provided'}</strong>
            </div>
          </section>

          <section className="account-panel account-shortcuts">
            <div className="account-panel-heading">
              <ShoppingBag size={19} />
              <h2>Your shopping</h2>
            </div>

            <Link to="/shop" className="account-action">
              <span>
                <ShoppingBag size={19} />
                Continue shopping
              </span>
              <ArrowRight size={18} />
            </Link>

            <div className="account-action account-action-disabled">
              <span>
                <MapPin size={19} />
                Saved addresses
              </span>
              <span className="account-coming-soon">Coming soon</span>
            </div>

            <div className="account-action account-action-disabled">
              <span>
                <ShoppingBag size={19} />
                Order history
              </span>
              <span className="account-coming-soon">Coming soon</span>
            </div>
          </section>
        </div>

        <div className="account-footer">
          <p>Your privacy matters. Your purchases are handled discreetly.</p>
          <Link to="/shop">Explore the collection <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  )
}
