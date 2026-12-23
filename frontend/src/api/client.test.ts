import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  apiFetch,
  clearToken,
  setToken,
  subscribeUnauthorized,
  TOKEN_KEY,
} from './client'

const storage = new Map<string, string>()

vi.stubGlobal('localStorage', {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
})

beforeEach(() => {
  storage.clear()
  vi.restoreAllMocks()
})

describe('apiFetch', () => {
  it('attaches the bearer auth header', async () => {
    setToken('test-token')
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/courses')

    expect(fetchMock).toHaveBeenCalledOnce()
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(new Headers(request.headers).get('Authorization')).toBe('Bearer test-token')
  })

  it('parses detail error bodies into ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Course code already exists.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    ))

    await expect(apiFetch('/courses', { method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Course code already exists.',
    } satisfies Partial<ApiError>)
  })

  it('clears the token and notifies on protected 401', async () => {
    setToken('expired-token')
    const listener = vi.fn()
    const unsubscribe = subscribeUnauthorized(listener)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Unauthorized' }), { status: 401 }),
    ))

    await expect(apiFetch('/courses')).rejects.toBeInstanceOf(ApiError)

    expect(storage.has(TOKEN_KEY)).toBe(false)
    expect(listener).toHaveBeenCalledOnce()
    unsubscribe()
  })

  it('does not clear the token or notify for login 401', async () => {
    setToken('existing-token')
    const listener = vi.fn()
    const unsubscribe = subscribeUnauthorized(listener)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Incorrect email or password.' }), { status: 401 }),
    ))

    await expect(apiFetch('/auth/login', {
      method: 'POST',
      isLogin: true,
    })).rejects.toMatchObject({ status: 401 })

    expect(storage.get(TOKEN_KEY)).toBe('existing-token')
    expect(listener).not.toHaveBeenCalled()
    unsubscribe()
  })

  it('does not set Content-Type for multipart bodies', async () => {
    const form = new FormData()
    form.set('matric_number', 'AFIT/22/1040')
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 201 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await apiFetch('/students/register', { method: 'POST', body: form })

    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(new Headers(request.headers).has('Content-Type')).toBe(false)
  })

  it('returns a generic 422 message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: [{ msg: 'field required' }] }), { status: 422 }),
    ))

    await expect(apiFetch('/courses')).rejects.toMatchObject({
      status: 422,
      message: 'Invalid request.',
    })
  })

  it('clears token through the exported helper', () => {
    setToken('token')
    clearToken()
    expect(storage.has(TOKEN_KEY)).toBe(false)
  })
})
