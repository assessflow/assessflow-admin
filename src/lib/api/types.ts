/**
 * Standard API envelope types matching the backend.
 * - Ok<T>: success case with data and optional requestId.
 * - Err: error case with code, message, and optional details.
 */
export type Ok<T> = {
  success: true
  data: T
  message?: string
  meta?: Record<string, unknown>
  requestId?: string
}

export type Err = {
  success: false
  error: { code: string; message: string; details?: unknown }
}

export type ApiUser = {
  id: string
  email: string
  name: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type LoginSuccess = {
  user: ApiUser
  token: string
}

// Consumers should use the unwrapped `LoginSuccess` when calling via api().
export type LoginResponse = Ok<LoginSuccess>
