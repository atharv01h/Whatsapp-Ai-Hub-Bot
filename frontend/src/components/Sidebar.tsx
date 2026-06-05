import { NavLink } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import {
  LayoutDashboard, MessageSquare, Bot, BookOpen,
  BarChart3, FileText, Settings, ChevronLeft,
  Zap, Wifi, WifiOff, Loader2, Sparkles, Users,
  TrendingUp, Kanban, Ticket, Calendar, Megaphone,
  Send, UserCheck, Activity, Info
} from 'lucide-react'
import { cn } from '../lib/utils'

const navSections = [
  {
    title: 'Workspace',
    items: [
      { to: '/', label: 'Home', icon: LayoutDashboard, exact: true },
      { to: '/chats', label: 'Chats', icon: MessageSquare },
      { to: '/playground', label: 'AI Playground', icon: Sparkles },
    ]
  },
  {
    title: 'Business Suite',
    items: [
      { to: '/crm', label: 'CRM', icon: Users },
      { to: '/leads', label: 'Leads', icon: TrendingUp },
      { to: '/pipeline', label: 'Sales Pipeline', icon: Kanban },
      { to: '/tickets', label: 'Support Tickets', icon: Ticket },
      { to: '/appointments', label: 'Appointments', icon: Calendar },
    ]
  },
  {
    title: 'Marketing',
    items: [
      { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
      { to: '/broadcasts', label: 'Broadcasts', icon: Send },
    ]
  },
  {
    title: 'AI & Settings',
    items: [
      { to: '/ai-settings', label: 'AI Control Center', icon: Bot },
      { to: '/branding', label: 'Branding & Identity', icon: UserCheck },
      { to: '/knowledge', label: 'Knowledge Base', icon: BookOpen },
      { to: '/settings', label: 'Settings', icon: Settings },
    ]
  },
  {
    title: 'System & Admin',
    items: [
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/logs', label: 'Logs', icon: FileText },
      { to: '/system', label: 'System Health', icon: Activity },
      { to: '/about', label: 'About', icon: Info },
    ]
  }
]

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, whatsappStatus, theme, toggleTheme } = useAppStore()
  const status = whatsappStatus?.status || 'DISCONNECTED'

  const statusIcon = {
    CONNECTED: <Wifi className="w-3.5 h-3.5 text-success" />,
    CONNECTING: <Loader2 className="w-3.5 h-3.5 text-warning animate-spin" />,
    QR_READY: <Zap className="w-3.5 h-3.5 text-blue-400" />,
    DISCONNECTED: <WifiOff className="w-3.5 h-3.5 text-muted-foreground" />,
  }[status]

  const statusLabel = {
    CONNECTED: whatsappStatus?.profileName || 'Connected',
    CONNECTING: 'Connecting...',
    QR_READY: 'Waiting for QR scan',
    DISCONNECTED: 'Disconnected',
  }[status]

  return (
    <aside className={cn(
      'flex flex-col h-screen bg-card border-r border-border transition-all duration-300 ease-in-out flex-shrink-0',
      sidebarCollapsed ? 'w-16' : 'w-60'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-border">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm text-foreground">WA AI Hub</span>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="w-7 h-7 mx-auto rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
        )}
        {!sidebarCollapsed && (
          <button onClick={toggleSidebar} className="btn-ghost p-1.5 rounded-md">
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status Bar */}
      {!sidebarCollapsed && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-muted/50 flex items-center gap-2">
          {statusIcon}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-foreground truncate">{statusLabel}</p>
            {status === 'CONNECTED' && whatsappStatus?.phoneNumber && (
              <p className="text-xs text-muted-foreground truncate">{whatsappStatus.phoneNumber}</p>
            )}
          </div>
          <div className={cn('status-dot', status.toLowerCase())} />
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-4 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                {section.title}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) => cn('sidebar-item', isActive && 'active')}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 pb-3 space-y-1">
        {sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="sidebar-item w-full justify-center"
            title="Expand sidebar"
          >
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        )}
        <button
          onClick={toggleTheme}
          className="sidebar-item w-full"
          title="Toggle theme"
        >
          <span className="text-base">{theme === 'dark' ? '☀️' : '🌙'}</span>
          {!sidebarCollapsed && (
            <span className="text-xs">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          )}
        </button>
      </div>
    </aside>
  )
}
