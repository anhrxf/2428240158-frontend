/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { api, setOnUnauthorized, tokenStore } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !tokenStore.get())

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  const loadMe = useCallback(async () => {
    const profile = await api('/auth/me')
    setUser(profile)
    return profile
  }, [])

  useEffect(() => {
    setOnUnauthorized(logout)
    if (!tokenStore.get()) {
      return () => setOnUnauthorized(null)
    }
    Promise.resolve()
      .then(() => loadMe())
      .catch(() => logout())
      .finally(() => setReady(true))
    return () => setOnUnauthorized(null)
  }, [loadMe, logout])

  const login = useCallback(async (username, password) => {
    const result = await api('/auth/login', {
      method: 'POST',
      data: { username, password },
    })
    tokenStore.set(result.token)
    try {
      return await loadMe()
    } catch (error) {
      tokenStore.clear()
      setUser(null)
      throw error
    }
  }, [loadMe])

  const value = useMemo(() => ({
    user,
    ready,
    login,
    logout,
    punyaRole: (...roles) => Boolean(user && roles.includes(user.role)),
  }), [user, ready, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider')
  return context
}

export function punyaRole(...roles) {
  // This helper intentionally mirrors the requested API name and reads auth context.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { user } = useAuth()
  return Boolean(user && roles.includes(user.role))
}

export function WajibLogin({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <main className="page"><p className="muted">Memeriksa sesi...</p></main>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
