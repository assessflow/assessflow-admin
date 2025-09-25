/** Returns the configured API base URL. */
export function getBaseUrl() {
  return import.meta.env.VITE_API_URL
}

/**
 * http
 *
 * Small fetch wrapper that attaches JSON headers and Authorization token
 * (if present), handles 401 by clearing auth, and parses JSON.
 */
export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const { token, logout } = await getAuthSnapshot()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init?.headers ?? {})
  } as Record<string, string>

  const res = await fetch(getBaseUrl() + path, {
    ...init,
    headers
  })
  if (!res.ok) {
    if (res.status === 401) {
      // Unauthorized; clear session
      logout()
    }
    const text = await res.text()
    throw new Error(text || `Request failed with ${res.status}`)
  }
  // Handle 204 No Content gracefully by returning undefined casted to T
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

// API envelope types and helpers
// Re-export envelope types used by the backend to avoid drift
export type Ok<T> = { success: true; data: T; message?: string; meta?: Record<string, unknown>; requestId?: string }
export type Err = { success: false; error: { code: string; message: string; details?: unknown } }

/**
 * api
 *
 * Fetch wrapper that unwraps the standard API envelope. On { success: false }
 * responses, it throws the full error envelope so callers can inspect
 * error.code and error.details (e.g., Zod issues for validation errors).
 */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(getBaseUrl() + path, {
    ...init,
    headers: await buildHeaders(init?.headers)
  })
  if (!res.ok) {
    // Preserve existing 401 behavior from http()
    if (res.status === 401) {
      const { logout } = await getAuthSnapshot()
      logout()
    }
    const text = await res.text()
    throw new Error(text || `Request failed with ${res.status}`)
  }
  // For endpoints that intentionally return 204 (no envelope), surface undefined
  if (res.status === 204) return undefined as T
  const json = (await res.json()) as unknown
  if (typeof json === 'object' && json !== null && (json as { success?: unknown }).success === true) {
    return (json as Ok<T>).data
  }
  // Throw the envelope as-is for the caller to handle
  throw json as Err
}

async function buildHeaders(extra?: HeadersInit): Promise<Record<string, string>> {
  const { token } = await getAuthSnapshot()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra as Record<string, string> | undefined)
  }
}

/**
 * Safely reads the auth store snapshot. Falls back gracefully when unavailable.
 */
async function getAuthSnapshot(): Promise<{ token: string | null; logout: () => void }> {
  try {
    const mod = await import('@/stores/auth')
    type AuthStoreShape = { getState?: () => { token: string | null; logout: () => void } }
    const store = (mod as { useAuthStore?: AuthStoreShape })?.useAuthStore
    const getState = store?.getState
    if (typeof getState === 'function') {
      const state = getState()
      return { token: state?.token ?? null, logout: typeof state?.logout === 'function' ? state.logout : () => {} }
    }
  } catch {
    // ignore dynamic import failures to allow unauthenticated flows (login page)
  }
  return { token: null, logout: () => {} }
}
