const API_URL = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const send = (path: string, init?: RequestInit) =>
  fetch(`${API_URL}/api${path}`, {
    ...init,
    credentials: API_URL ? 'include' : 'same-origin',
    headers: { Accept: 'application/json', ...init?.headers },
  })

export const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const early = new Map<string, { response: Promise<Response>; at: number }>()
const EARLY_TTL_MS = 15_000

export function prefetchGet(path: string) {
  if (!early.has(path)) early.set(path, { response: send(path), at: performance.now() })
}

function takeEarly(path: string, init?: RequestInit) {
  if (init?.method && init.method !== 'GET') return undefined
  const entry = early.get(path)
  early.delete(path)
  return entry && performance.now() - entry.at < EARLY_TTL_MS ? entry.response.catch(() => send(path, init)) : undefined
}

async function request(path: string, init?: RequestInit) {
  const response = await (takeEarly(path, init) ?? send(path, init))
  if (!response.ok) {
    throw new ApiError(response.status, `${init?.method ?? 'GET'} /api${path} failed with ${response.status}`)
  }
  return response
}

const markUtc = (key: string, value: unknown) =>
  /(At|Until)$/.test(key) && typeof value === 'string' && /T[\d:.]+$/.test(value) ? `${value}Z` : value

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await request(path, init)
  if (!response.headers.get('content-type')?.includes('json')) {
    throw new ApiError(response.status, `${init?.method ?? 'GET'} /api${path} returned ${response.headers.get('content-type')} instead of JSON, is /api proxied to the backend?`)
  }
  return JSON.parse(await response.text(), markUtc) as T
}

export async function apiSend(path: string, init?: RequestInit): Promise<void> {
  await request(path, init)
}

export async function putToStorage(uploadUrl: string, file: File, contentType: string) {
  const response = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': contentType } })
  if (!response.ok) throw new ApiError(response.status, `PUT to storage failed with ${response.status}`)
}
