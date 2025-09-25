import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/layouts/Sidebar'
import { Navbar } from '@/layouts/Navbar'
import { PageWrapper } from '@/layouts/PageWrapper'
import { SidebarProvider } from '@/components/ui/sidebar'

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className="flex w-full min-h-screen bg-background text-foreground">
        <Sidebar />
        <div className="flex min-h-screen flex-1 flex-col border-l border-border">
          <Navbar />
          <PageWrapper>
            <Outlet />
          </PageWrapper>
        </div>
      </div>
    </SidebarProvider>
  )
}
