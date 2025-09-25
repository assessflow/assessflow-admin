import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, ChevronLeft, Moon, PanelRightClose, Sun } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'

/**
 * Navbar
 *
 * App header with sidebar toggle and a user menu. Extracts handlers and uses
 * derived values to keep JSX lean.
 */
export function Navbar() {
  const toggleSidebar = useUIStore(s => s.toggleSidebar)
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const [open, setOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement | null>(null)
  const profileRef = useRef<HTMLDivElement | null>(null)
  const theme = useUIStore(s => s.theme)
  const toggleTheme = useUIStore(s => s.toggleTheme)
  const notifications = useUIStore(s => s.notifications)
  const markAllNotificationsRead = useUIStore(s => s.markAllNotificationsRead)
  const removeNotification = useUIStore(s => s.removeNotification)
  const location = useLocation()
  const navigate = useNavigate()

  const userInitial = useMemo(() => user?.name?.[0] ?? 'U', [user])
  const userLabel = useMemo(() => user?.name ?? 'Guest', [user])
  const handleToggleMenu = useCallback(() => setOpen(v => !v), [])
  const handleLogout = useCallback(() => logout(), [logout])

  // Build breadcrumbs from current pathname
  const crumbs = useMemo(() => {
    const labels: Record<string, string> = {
      dashboard: 'Dashboard',
      assessments: 'Assessments',
      editor: 'Editor',
      clients: 'Clients',
      users: 'Users',
      analytics: 'Analytics',
      settings: 'Settings'
    }
    const parts = location.pathname.split('/').filter(Boolean)
    let path = ''
    return parts.map(seg => {
      path += `/${seg}`
      return { to: path, label: labels[seg] ?? seg }
    })
  }, [location.pathname])

  const handleBack = useCallback(() => {
    if (history.length > 1) navigate(-1)
    else navigate('/dashboard')
  }, [navigate])

  // Close popovers on outside click and Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false)
      }
      if (open && profileRef.current && !profileRef.current.contains(target)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (notifOpen) setNotifOpen(false)
        if (open) setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [notifOpen, open])

  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-background border-b border-border">
      <div className="mx-auto flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8 text-foreground">
        <div className="flex items-center gap-2">
          <button aria-label="Toggle sidebar" onClick={toggleSidebar} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground bg-transparent cursor-pointer">
            <PanelRightClose className="h-6 w-6" />
          </button>
          <button aria-label="Go back" onClick={handleBack} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm border border-border text-foreground bg-transparent cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <nav aria-label="Breadcrumb" className="ml-2 hidden items-center gap-1 text-sm sm:flex">
            <NavLink to="/dashboard" className="hover:underline text-foreground">
              Home
            </NavLink>
            {crumbs.map((c, i) => (
              <div key={c.to} className="flex items-center gap-1">
                <span className="text-muted-foreground">/</span>
                {i < crumbs.length - 1 ? (
                  <NavLink to={c.to} className="hover:underline text-foreground">
                    {c.label}
                  </NavLink>
                ) : (
                  <span className="text-muted-foreground">{c.label}</span>
                )}
              </div>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Toggle theme" onClick={toggleTheme} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground bg-transparent cursor-pointer">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <div ref={notifRef} className="relative">
            <button aria-label="Notifications" onClick={() => setNotifOpen(v => !v)} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-foreground bg-transparent cursor-pointer">
              <Bell className="h-4 w-4" />
              {notifications.some(n => !n.read) && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-md p-2 shadow-lg border border-border bg-popover">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-sm font-semibold">Notifications</div>
                  <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs bg-transparent text-foreground cursor-pointer">
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                </div>
                <div className="max-h-80 space-y-1 overflow-auto">
                  {notifications.length === 0 && <div className="p-2 text-xs text-muted-foreground">You're all caught up.</div>}
                  {notifications.map(n => (
                    <div key={n.id} className="rounded p-2 text-xs border border-border bg-card text-foreground">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{n.title}</div>
                        {!n.read && <span className="ml-2 h-2 w-2 rounded-full bg-indigo-500" />}
                      </div>
                      {n.body && <div className="mt-1 text-muted-foreground">{n.body}</div>}
                      <div className="mt-2 text-[10px] text-muted-foreground">{n.date.toLocaleString?.() ?? ''}</div>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => removeNotification(n.id)} className="rounded px-2 py-0.5 border border-border bg-transparent text-foreground cursor-pointer">
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div ref={profileRef} className="relative">
            <button onClick={handleToggleMenu} className="flex items-center gap-2 rounded-md px-2 py-1 text-sm border border-border bg-transparent text-foreground cursor-pointer">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">{userInitial}</div>
              <span className="hidden sm:inline">{userLabel}</span>
            </button>
            {open && (
              <div className="absolute right-0 mt-2 w-48 rounded-md p-2 shadow-lg border border-border bg-popover text-foreground">
                <button onClick={handleLogout} className="w-full rounded px-2 py-1 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
