import { create } from 'zustand'

type UIState = {
  /** Whether the main app sidebar is collapsed to icon-only */
  isSidebarCollapsed: boolean
  /** Pixel width of the main app sidebar when expanded */
  sidebarWidth: number
  /** Pixel width of the editor activity sidebar */
  editorSidebarWidth: number
  /** Theme preference for the app */
  theme: 'light' | 'dark'
  /** Set theme and apply to document root */
  setTheme: (theme: 'light' | 'dark') => void
  /** Toggle between light and dark themes */
  toggleTheme: () => void
  /** Toggle collapse state for the main sidebar */
  toggleSidebar: () => void
  /** Set main sidebar width (clamped by callers) */
  setSidebarWidth: (width: number) => void
  /** Set editor activity sidebar width (clamped by callers) */
  setEditorSidebarWidth: (width: number) => void
  /** In-app notifications */
  notifications: Array<{ id: string; title: string; body?: string; read: boolean; date: Date }>
  addNotification: (n: { id?: string; title: string; body?: string }) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  removeNotification: (id: string) => void
}

/**
 * useUIStore
 *
 * UI preferences and toggles (e.g., sidebar state).
 */
export const useUIStore = create<UIState>(set => {
  // Determine initial theme from localStorage or system preference
  let initialTheme: 'light' | 'dark' = 'light'
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('theme')
      if (stored === 'light' || stored === 'dark') {
        initialTheme = stored
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        initialTheme = 'dark'
      }
    } catch {
      // ignore storage read errors (e.g., private mode)
    }
  }

  // Apply the theme class immediately on load to match initial state
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', initialTheme === 'dark')
  }

  return {
    isSidebarCollapsed: false,
    sidebarWidth: 256,
    editorSidebarWidth: 288,
    theme: initialTheme,
    setTheme: theme => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        try {
          localStorage.setItem('theme', theme)
        } catch {
          // ignore storage write errors (e.g., private mode)
        }
      }
      set({ theme })
    },
    toggleTheme: () =>
      set(state => {
        const next = state.theme === 'dark' ? 'light' : 'dark'
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', next === 'dark')
          try {
            localStorage.setItem('theme', next)
          } catch {
            // ignore storage write errors
          }
        }
        return { theme: next }
      }),
    toggleSidebar: () => set(state => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
    setSidebarWidth: width => set({ sidebarWidth: width }),
    setEditorSidebarWidth: width => set({ editorSidebarWidth: width }),
    notifications: [],
    addNotification: n =>
      set(state => {
        const id = n.id ?? Math.random().toString(36).slice(2, 9)
        const next = { id, title: n.title, body: n.body, read: false, date: new Date() }
        return { notifications: [next, ...state.notifications] }
      }),
    markNotificationRead: id => set(state => ({ notifications: state.notifications.map(x => (x.id === id ? { ...x, read: true } : x)) })),
    markAllNotificationsRead: () => set(state => ({ notifications: state.notifications.map(x => ({ ...x, read: true })) })),
    removeNotification: id => set(state => ({ notifications: state.notifications.filter(x => x.id !== id) }))
  }
})
