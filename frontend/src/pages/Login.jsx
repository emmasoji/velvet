
import { useState } from 'react'
import {
  useNavigate,
  useLocation,
  Link,
} from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Login() {
  const { login } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      await login(email, password)

      navigate(
        from.startsWith('/admin') && from !== '/admin/login'
          ? from
          : '/admin',
        { replace: true }
      )
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Admin sign in</h1>

        <p className="auth-sub">
          Velvet Ride administration
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="auth-form"
        >
          <label>
            Email

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Admin email"
              autoComplete="username"
            />
          </label>

          <label>
            Password

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password"
              autoComplete="current-password"
            />
          </label>

          <button
            type="submit"
            className="btn btn-primary auth-btn"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in to admin'}
          </button>
        </form>

        <p className="auth-switch">
          Customer?{' '}
          <Link to="/account/login">
            Sign in here
          </Link>
        </p>

        <p className="auth-switch">
          <Link to="/">
            Return to storefront
          </Link>
        </p>
      </div>
    </div>
  )
}
