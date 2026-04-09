import { clearAuthSession, getAuthToken } from '@/lib/auth'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8013/api'

type JsonRecord = Record<string, unknown>

export async function apiRequest<T extends JsonRecord>(
  path: string,
  init: RequestInit,
): Promise<{ response: Response; payload: T }> {
  const headers = new Headers(init.headers ?? {})

  headers.set('Accept', 'application/json')

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  })

  const payload = (await response.json().catch(() => ({}))) as T

  return { response, payload }
}

export async function authenticatedApiRequest<T extends JsonRecord>(
  path: string,
  init: RequestInit,
): Promise<{ response: Response; payload: T }> {
  const token = getAuthToken()
  const headers = new Headers(init.headers ?? {})

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const result = await apiRequest<T>(path, {
    ...init,
    headers,
  })

  if (result.response.status === 401) {
    clearAuthSession()
  }

  return result
}