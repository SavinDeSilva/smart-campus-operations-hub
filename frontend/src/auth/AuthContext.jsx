import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import http from '../api/http'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadSession = async () => {
    try {
      const { data } = await http.get('/auth/me')
      setUser(data)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSession()
  }, [])

  const logout = async () => {
    await http.post('/auth/logout')
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, loading, setUser, refresh: loadSession, logout }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

