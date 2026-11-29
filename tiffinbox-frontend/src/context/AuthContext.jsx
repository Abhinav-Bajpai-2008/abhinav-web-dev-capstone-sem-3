import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthContext } from './authContext'
import { jsonOptions, readResponse } from '../utils/http'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setAccessToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const tokenRef = useRef(null)
  const refreshPromiseRef = useRef(null)

  const saveSession = useCallback((session) => {
    if (!session?.accessToken) return
    tokenRef.current = session.accessToken
    setAccessToken(session.accessToken)
    if (session.user) setUser(session.user)
    setAuthError('')
  }, [])

  const clearSession = useCallback(() => {
    tokenRef.current = null
    setAccessToken(null)
    setUser(null)
  }, [])

  const refreshAccessToken = useCallback(() => {
    if (!refreshPromiseRef.current) {
      refreshPromiseRef.current = (async () => {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        })
        if (response.status === 401) return null
        const session = await readResponse(response)
        saveSession(session)
        return session
      })().finally(() => {
        refreshPromiseRef.current = null
      })
    }

    return refreshPromiseRef.current
  }, [saveSession])

  useEffect(() => {
    let active = true
    refreshAccessToken()
      .then((session) => {
        if (!active || !session) return
        saveSession(session)
      })
      .catch((error) => {
        if (active) setAuthError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshAccessToken, saveSession])

  const authFetch = useCallback(async (endpoint, options = {}) => {
    const url = /^https?:\/\//i.test(endpoint)
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
    const send = (token) => {
      const headers = new Headers(options.headers || {})
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return fetch(url, { ...options, headers, credentials: 'include' })
    }

    const response = await send(tokenRef.current)
    if (response.status !== 401 || url === `${API_BASE_URL}/auth/refresh`) return response

    let session = null
    try {
      session = await refreshAccessToken()
    } catch {
      clearSession()
      return response
    }
    if (!session?.accessToken) {
      clearSession()
      return response
    }
    return send(session.accessToken)
  }, [clearSession, refreshAccessToken])

  const login = useCallback(async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      ...jsonOptions('POST', credentials),
      credentials: 'include',
    })
    const session = await readResponse(response)
    saveSession(session)
    return session.user
  }, [saveSession])

  const register = useCallback(async (details) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      ...jsonOptions('POST', details),
      credentials: 'include',
    })
    return readResponse(response)
  }, [])

  const logout = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      await readResponse(response)
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo(() => ({
    user,
    accessToken,
    loading,
    authError,
    login,
    register,
    logout,
    authFetch,
  }), [user, accessToken, loading, authError, login, register, logout, authFetch])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
