import { useState } from 'react'
import { useAuthStore, type Role } from '@/stores/auth'
import { useLocation, useNavigate } from 'react-router-dom'
import { loginRequest } from '@/lib/api/auth'
import type { LoginSuccess } from '@/lib/api/types'
import { decodeJwtPayload } from '@/lib/jwt'
import { toast } from 'sonner'

export default function Login() {
  const login = useAuthStore(s => s.login)
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
    role?: string
    form?: string
  }>({})

  function validate(): boolean {
    const nextErrors: typeof errors = {}
    // Basic email check
    if (!email) nextErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email'

    if (!password) nextErrors.password = 'Password is required'
    else if (password.length < 8) nextErrors.password = 'Must be at least 8 characters'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  // Map the JWT role claim to the dashboard Role union (uppercase)
  function mapTokenRole(token: string): Role {
    const payload = decodeJwtPayload<{ role?: string }>(token)
    const role = (payload?.role || '').toUpperCase()
    return role === 'ADMIN' ? 'ADMIN' : 'USER'
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setErrors({})
    try {
      const payload: LoginSuccess = await loginRequest({ email, password })
      const mappedRole = mapTokenRole(payload.token)
      login(
        {
          id: payload.user.id,
          name: payload.user.name,
          email: payload.user.email
        },
        mappedRole,
        payload.token
      )
      const to = location?.state?.from?.pathname ?? '/dashboard'
      navigate(to, { replace: true })
      toast.success('Signed in successfully')
    } catch (err: unknown) {
      setErrors(prev => ({
        ...prev,
        form: err instanceof Error ? err.message : 'Something went wrong'
      }))
      const message = err instanceof Error ? err.message : 'Failed to sign in'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-sm text-gray-500">Sign in to your account</p>

        {errors.form ? <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">{errors.form}</div> : null}

        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={['mt-1 w-full rounded-md border bg-transparent px-3 py-2 text-sm outline-none', 'border-gray-300 placeholder:text-gray-400 focus:border-indigo-500 dark:border-gray-700', errors.email ? 'border-red-500 focus:border-red-500' : ''].join(' ')}
              placeholder="you@example.com"
            />
            {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Password
            </label>
            <div className="mt-1 flex w-full items-stretch rounded-md border border-gray-300 focus-within:border-indigo-500 dark:border-gray-700">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-transparent px-3 py-2 text-sm outline-none" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="px-3 text-xs text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password ? <p className="mt-1 text-xs text-red-600">{errors.password}</p> : null}
          </div>

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-70">
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-500">Use your credentials to sign in.</p>
      </div>
    </div>
  )
}
