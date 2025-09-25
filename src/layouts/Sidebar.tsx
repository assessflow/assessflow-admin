import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { Settings, UserRound } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import { Sidebar as UISidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from '@/components/ui/sidebar'

const baseNavItems = [{ to: '/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }]

export function Sidebar() {
  const role = useAuthStore(s => s.role)
  const isSidebarCollapsed = useUIStore(s => s.isSidebarCollapsed)
  const navItems = useMemo(() => {
    const items = [...baseNavItems]
    // Only admins see Clients and Logs
    if (role === 'ADMIN' && !items.find(i => i.to === '/test')) {
      items.splice(2, 0, { to: '/test', label: 'Test', icon: <UserRound className="w-4 h-4" /> })
    }
    return items
  }, [role])

  return (
    <SidebarProvider open={isSidebarCollapsed}>
      <UISidebar side="left" variant="floating" collapsible="icon">
        <SidebarHeader>{!isSidebarCollapsed ? <div className="flex h-12 items-center justify-center px-2 text-sm font-semibold">A</div> : <div className="flex h-12 items-center px-2 text-sm font-semibold">ASMT</div>}</SidebarHeader>
        <SidebarContent className="px-2">
          <SidebarMenu>
            {navItems.map(item => (
              <SidebarMenuItem key={item.to}>
                <NavLink to={item.to}>
                  {({ isActive }) => (
                    <SidebarMenuButton asChild isActive={isActive}>
                      <a>
                        {item.icon}
                        <span>{item.label}</span>
                      </a>
                    </SidebarMenuButton>
                  )}
                </NavLink>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </UISidebar>
    </SidebarProvider>
  )
}
