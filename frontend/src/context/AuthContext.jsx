
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null)
      return null
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, role, avatar_url')
      .eq('id', authUser.id)
      .single()

    if (error || !profile) {
      console.error('Profile loading failed:', error?.message)
      setUser(null)
      return null
    }

    const account = {
      ...profile,
      email: authUser.email,
    }

    setUser(account)
    return account
  }, [])

  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      const { data: { session }, error } =
        await supabase.auth.getSession()

      if (error) {
        console.error('Session loading failed:', error.message)
      }

      if (mounted) {
        await loadProfile(session?.user ?? null)
        setLoading(false)
      }
    }

    initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null)
        setLoading(false)
        return
      }

      Promise.resolve().then(() => {
        if (mounted) loadProfile(session.user)
      })
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  // Shared authentication with role-specific access checks.
  const authenticate = async (email, password, expectedRole) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    const account = await loadProfile(data.user)

    if (!account) {
      await supabase.auth.signOut()
      throw new Error('Your account profile could not be loaded.')
    }

    if (account.role !== expectedRole) {
      await supabase.auth.signOut()
      setUser(null)

      throw new Error(
        expectedRole === 'admin'
          ? 'This account does not have administrator access.'
          : 'This account is not registered as a customer account.'
      )
    }

    return account
  }

  const login = (email, password) =>
    authenticate(email, password, 'admin')

  const customerLogin = (email, password) =>
    authenticate(email, password, 'customer')

  const register = async ({ email, password, full_name }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: full_name || '',
        },
      },
    })

    if (error) throw error

    if (data.user && data.session) {
      const account = await loadProfile(data.user)

      if (account?.role !== 'customer') {
        await supabase.auth.signOut()
        throw new Error(
          'Your customer profile could not be created correctly. Please contact support.'
        )
      }
    }

    return {
      ...data,
      requiresEmailConfirmation: !data.session,
    }
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) throw error

    setUser(null)
  }

  const isAdmin = user?.role === 'admin'
  const isCustomer = user?.role === 'customer'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        isCustomer,
        login,
        customerLogin,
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

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return ctx
}
