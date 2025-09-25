import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Roles are aligned to backend values to avoid case mismatches
export type Role = 'ADMIN' | 'USER'

export type User = {
  id: string
  name: string
  email: string
}

export type AuthState = {
  user: User | null
  role: Role | null
  token: string | null
  isAuthenticated: boolean
  login: (user: User, role: Role, token: string) => void
  logout: () => void
}

/**
 * useAuthStore
 *
 * Persists authenticated user info, role and token. Provides login/logout.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      user: null,
      role: null,
      token: null,
      isAuthenticated: false,
      login: (user, role, token) => set({ user, role, token, isAuthenticated: true }),
      logout: () => set({ user: null, role: null, token: null, isAuthenticated: false })
    }),
    {
      name: 'auth'
    }
  )
)
