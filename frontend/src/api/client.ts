export const TOKEN_KEY = 'attendance_token'
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ApiRequestOptions = RequestInit & {
  isLogin?: boolean
  responseType?: 'json' | 'blob'
}

const unauthorizedListeners = new Set<() => void>()

export function subscribeUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { isLogin = false, responseType = 'json', headers, ...init } = options
  const requestHeaders = new Headers(headers)
  const token = getToken()

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }
  if (!(init.body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    if (init.body !== undefined) {
      requestHeaders.set('Content-Type', 'application/json')
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: requestHeaders,
  })

  if (response.status === 401 && !isLogin) {
    clearToken()
    unauthorizedListeners.forEach((listener) => listener())
  }

  if (!response.ok) {
    if (responseType === 'blob') {
      try {
        const body = await response.json() as { detail?: string | unknown[] }
        if (Array.isArray(body.detail)) {
          throw new ApiError(response.status, 'Invalid request.')
        }
        throw new ApiError(response.status, typeof body.detail === 'string' ? body.detail : 'Request failed.')
      } catch (error) {
        if (error instanceof ApiError) throw error
      }
    } else {
      try {
        const body = await response.json() as { detail?: string | unknown[] }
        if (Array.isArray(body.detail)) {
          throw new ApiError(response.status, 'Invalid request.')
        }
        throw new ApiError(
          response.status,
          typeof body.detail === 'string' ? body.detail : 'Request failed.',
        )
      } catch (error) {
        if (error instanceof ApiError) throw error
      }
    }
    throw new ApiError(response.status, 'Request failed.')
  }

  if (responseType === 'blob') {
    return response as T
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json() as Promise<T>
}
