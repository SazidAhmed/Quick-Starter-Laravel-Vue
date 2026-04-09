import { pinia } from '@/stores'
import { useSessionStore } from '@/stores/session'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8013/api'

export type ApiPayload = Record<string, unknown>
export type ValidationErrors = Record<string, string[]>

type RequestBody = BodyInit | Record<string, unknown> | null | undefined

type RequestOptions = {
  authenticated?: boolean
  body?: RequestBody
  headers?: HeadersInit
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
}

export class ApiError<T extends ApiPayload = ApiPayload> extends Error {
  status: number
  payload: T

  constructor(message: string, status: number, payload: T) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

export function isApiError<T extends ApiPayload = ApiPayload>(error: unknown): error is ApiError<T> {
  return error instanceof ApiError
}

function isBodyInit(value: RequestBody): value is BodyInit {
  if (!value) {
    return false
  }

  return (
    typeof value === 'string'
    || value instanceof Blob
    || value instanceof ArrayBuffer
    || ArrayBuffer.isView(value)
    || value instanceof FormData
    || value instanceof URLSearchParams
    || value instanceof ReadableStream
  )
}

function normalizeBody(body: RequestBody) {
  if (!body) {
    return undefined
  }

  if (isBodyInit(body)) {
    return body
  }

  return JSON.stringify(body)
}

async function request<T extends ApiPayload>(path: string, options: RequestOptions = {}): Promise<T> {
  const sessionStore = useSessionStore(pinia)
  const headers = new Headers(options.headers ?? {})
  const body = normalizeBody(options.body)

  headers.set('Accept', 'application/json')

  if (body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options.authenticated && sessionStore.bearerToken) {
    headers.set('Authorization', `Bearer ${sessionStore.bearerToken}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body,
  })

  const payload = (await response.json().catch(() => ({}))) as T

  if (!response.ok) {
    if (options.authenticated && response.status === 401) {
      sessionStore.clearSession()
    }

    const message = typeof payload.message === 'string' ? payload.message : 'Request failed.'
    throw new ApiError(message, response.status, payload)
  }

  return payload
}

export const http = {
  get<T extends ApiPayload>(path: string, options: Omit<RequestOptions, 'body' | 'method'> = {}) {
    return request<T>(path, { ...options, method: 'GET' })
  },
  post<T extends ApiPayload>(path: string, body?: RequestBody, options: Omit<RequestOptions, 'body' | 'method'> = {}) {
    return request<T>(path, { ...options, method: 'POST', body })
  },
  put<T extends ApiPayload>(path: string, body?: RequestBody, options: Omit<RequestOptions, 'body' | 'method'> = {}) {
    return request<T>(path, { ...options, method: 'PUT', body })
  },
  delete<T extends ApiPayload>(path: string, options: Omit<RequestOptions, 'body' | 'method'> = {}) {
    return request<T>(path, { ...options, method: 'DELETE' })
  },
}