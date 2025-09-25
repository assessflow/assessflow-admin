import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout.tsx'
import Login from '@/features/auth/Login.tsx'
import { ProtectedRoute, RoleRoute } from '@/routes/guards.tsx'
import { Modal } from '@/components/common/Modal'
import { useModalStore } from '@/stores/modal.ts'
import { getModalConfig } from '@/components/modals/registry'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/sonner'
import Settings from './features/settings/Settings'

const qc = new QueryClient()

function App() {
  // Register core editor node types once at app startup
  const { isOpen, key, data, close } = useModalStore()
  const modal = getModalConfig(key)

  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/users"
                element={
                  <RoleRoute roles={['ADMIN']}>
                    <Outlet />
                  </RoleRoute>
                }
              >
                {/* <Route index element={<Users />} /> */}
              </Route>
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
        <Modal open={isOpen} onClose={close} title={modal?.title ?? key} size={modal?.size ?? 'md'}>
          {modal ? <modal.component data={data} close={close} /> : null}
        </Modal>
        <Toaster position="top-right" richColors closeButton expand />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
