import { api } from './client'
import type { LoginPayload, LoginSuccess } from './types'

/**
 * Sends a login request and returns the unwrapped payload containing user and token.
 * The server responds with the standard envelope, which `api()` unwraps for us.
 */
export async function loginRequest(payload: LoginPayload): Promise<LoginSuccess> {
  return api<LoginSuccess>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
}
