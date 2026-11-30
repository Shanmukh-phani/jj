import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ApiClientError } from '../services/apiClient.js'
import {
  changeAdminPassword,
  fetchAdminProfile,
  loginAdmin,
  logoutAdmin,
} from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [status, setStatus] = useState('loading')

  const refresh = useCallback(async () => {
    try {
      const response = await fetchAdminProfile()
      setAdmin(response.data)
      setStatus('authenticated')
      return response.data
    } catch (error) {
      setAdmin(null)
      setStatus('unauthenticated')
      if (error instanceof ApiClientError && error.status === 401) {
        return null
      }
      throw error
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        await refresh()
      } catch {
        if (!cancelled) {
          setAdmin(null)
          setStatus('unauthenticated')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [refresh])

  const login = useCallback(async ({ email, password }) => {
    const response = await loginAdmin({ email, password })
    setAdmin(response.data.admin)
    setStatus('authenticated')
    return response.data.admin
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutAdmin()
    } finally {
      setAdmin(null)
      setStatus('unauthenticated')
    }
  }, [])

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    const response = await changeAdminPassword({ currentPassword, newPassword })
    setAdmin(response.data.admin)
    setStatus('authenticated')
    return response.data.admin
  }, [])

  const value = useMemo(
    () => ({
      admin,
      status,
      isAuthenticated: status === 'authenticated',
      isLoading: status === 'loading',
      login,
      logout,
      changePassword,
      refresh,
    }),
    [admin, status, login, logout, changePassword, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
