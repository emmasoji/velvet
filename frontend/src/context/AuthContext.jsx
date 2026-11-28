import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const DEMO_USERS = [
  {
    id: 'admin-001',
    email: 'admin@velvetride.com',
    password: 'admin123',
    full_name: 'Admin User',
    role: 'admin',
  },
  {
    id: 'user-001',
    email: 'customer@example.com',
    password: 'customer123',
    full_name: 'Alex Rivera',
    role: 'customer',
  },
]

const STORAGE_KEY = 'velvet-user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.id && parsed.email && parsed.role) return parsed
    return null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  // Initialize from localStorage synchronously so refresh keeps the session
  const [user, setUser] = useState(() => readStoredUser())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = readStoredUser()
    setUser(stored)
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    )
    if (!found) {
      throw new Error('Invalid email or password')
    }
    const session = {
      id: found.id,
      email: found.email,
      full_name: found.full_name,
      role: found.role,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    setUser(session)
    return session
  }

  const register = async ({ email, password, full_name }) => {
    if (DEMO_USERS.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Email already registered')
    }
    const session = {
      id: `user-${Date.now()}`,
      email,
      full_name: full_name || '',
      role: 'customer',
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    setUser(session)
    return session
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  const isAdmin = user?.role === 'admin'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
