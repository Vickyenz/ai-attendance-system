import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { clearToken, getToken, setToken, subscribeUnauthorized } from '../api/client'
import type { Lecturer, LoginRequest, SignupRequest } from '../api/types'
import { getCurrentLecturer, login as loginRequest, signup as signupRequest } from '../api/hooks'

interface AuthContextValue {
  token: string | null
  lecturer: Lecturer | null
  isAuthenticated: boolean
  isLecturerLoading: boolean
  login: (credentials: LoginRequest) => Promise<void>
  signup: (details: SignupRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getExpiredTime(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = JSON.parse(atob(normalized)) as { exp?: number }
    return typeof decoded.exp === 'number' ? decoded.exp : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [token, setTokenState] = useState<string | null>(() => {
    const stored = getToken()
    if (!stored) return null
    const exp = getExpiredTime(stored)
    if (exp && exp * 1000 <= Date.now()) {
      clearToken()
      return null
    }
    return stored
  })
  const [lecturer, setLecturer] = useState<Lecturer | null>(null)
  const [isLecturerLoading, setIsLecturerLoading] = useState(Boolean(token))

  const logout = useCallback(() => {
    clearToken()
    setTokenState(null)
    setLecturer(null)
  }, [])

  useEffect(() => subscribeUnauthorized(() => {
    logout()
    navigate('/login', { replace: true })
  }), [logout, navigate])

  useEffect(() => {
    if (!token) {
      setLecturer(null)
      setIsLecturerLoading(false)
      return
    }

    let cancelled = false
    setIsLecturerLoading(true)
    getCurrentLecturer()
      .then((current) => {
        if (!cancelled) setLecturer(current)
      })
      .catch(() => {
        if (!cancelled) setLecturer(null)
      })
      .finally(() => {
        if (!cancelled) setIsLecturerLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const login = useCallback(async (credentials: LoginRequest) => {
    const response = await loginRequest(credentials)
    setToken(response.access_token)
    setTokenState(response.access_token)
  }, [])

  const signup = useCallback(async (details: SignupRequest) => {
    await signupRequest(details)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    token,
    lecturer,
    isAuthenticated: Boolean(token),
    isLecturerLoading,
    login,
    signup,
    logout,
  }), [token, lecturer, isLecturerLoading, login, signup, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
