import { useState } from 'react'
import { Users, Calendar, LayoutGrid, Shield, Settings } from 'lucide-react'
import { theme } from '../theme.js'

const Sidebar = ({ activePage, setActivePage, isAdmin, setIsAdmin }) => {
  const [hoveredItem, setHoveredItem] = useState(null)

  const navItems = [
    { id: 'roster', label: 'Roster', icon: Users },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'formations', label: 'Formations', icon: LayoutGrid, adminOnly: true },
    { id: 'admin', label: 'Admin Panel', icon: Settings, adminOnly: true },
  ]

  const visibleNavItems = navItems.filter(item => !item.adminOnly || isAdmin)

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col z-50"
        style={{ backgroundColor: theme.colors.sidebar }}
      >
        {/* Logo Section */}
        <div className="p-6 border-b" style={{ borderColor: theme.colors.border }}>
          <h1
            className="text-lg font-bold tracking-wide"
            style={{ color: theme.colors.textPrimary }}
          >
            DONVALE PRESBYTERIAN FC
          </h1>
          <p
            className="text-sm mt-1 tracking-wider"
            style={{ color: theme.colors.textSecondary }}
          >
            FOOTBALL MANAGER
          </p>
        </div>

        {/* Admin Toggle - Top Right Area */}
        <div className="absolute top-4 right-4">
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className="relative p-2 rounded transition-all duration-200 group"
            style={{
              backgroundColor: isAdmin ? theme.colors.yellow : 'transparent',
              color: isAdmin ? theme.colors.sidebar : theme.colors.textMuted,
            }}
            onMouseEnter={() => setHoveredItem('admin')}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <Shield className="w-5 h-5" strokeWidth={1.5} />

            {/* Admin Tooltip */}
            {hoveredItem === 'admin' && (
              <div
                className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded text-sm whitespace-nowrap z-10"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.textPrimary,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {isAdmin ? 'Admin Mode On' : 'Admin Mode Off'}
              </div>
            )}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 mt-4">
          <ul className="space-y-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id

              return (
                <li key={item.id} className="relative">
                  <button
                    onClick={() => setActivePage(item.id)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded transition-all duration-200"
                    style={{
                      backgroundColor: isActive ? theme.colors.cardBg : 'transparent',
                      borderLeft: isActive ? `3px solid ${theme.colors.yellow}` : '3px solid transparent',
                    }}
                  >
                    <Icon
                      className="w-5 h-5"
                      strokeWidth={1.5}
                      style={{
                        color: isActive ? theme.colors.yellow : theme.colors.textSecondary,
                      }}
                    />
                    <span
                      className="font-medium"
                      style={{
                        color: isActive ? theme.colors.textPrimary : theme.colors.textSecondary,
                      }}
                    >
                      {item.label}
                    </span>
                  </button>

                  {/* Hover Tooltip */}
                  {hoveredItem === item.id && !isActive && (
                    <div
                      className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded text-sm whitespace-nowrap z-10"
                      style={{
                        backgroundColor: theme.colors.background,
                        color: theme.colors.textPrimary,
                        border: `1px solid ${theme.colors.border}`,
                      }}
                    >
                      {item.label}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div
          className="p-4 border-t"
          style={{ borderColor: theme.colors.border }}
        >
          <p
            className="text-xs text-center"
            style={{ color: theme.colors.textMuted }}
          >
            {isAdmin ? 'Admin Mode' : 'Viewer Mode'}
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t"
        style={{
          backgroundColor: theme.colors.sidebar,
          borderColor: theme.colors.border,
        }}
      >
        <div className="flex items-center justify-around py-2 px-4 safe-area-inset-bottom">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                className="relative flex flex-col items-center gap-1 px-4 py-2 rounded transition-all duration-200"
                style={{
                  backgroundColor: isActive ? theme.colors.cardBg : 'transparent',
                }}
              >
                <Icon
                  className="w-6 h-6"
                  strokeWidth={1.5}
                  style={{
                    color: isActive ? theme.colors.yellow : theme.colors.textSecondary,
                  }}
                />
                <span
                  className="text-xs font-medium"
                  style={{
                    color: isActive ? theme.colors.textPrimary : theme.colors.textSecondary,
                  }}
                >
                  {item.label.split(' ')[0]}
                </span>

                {/* Mobile Tooltip */}
                {hoveredItem === item.id && (
                  <div
                    className="absolute bottom-full mb-2 px-3 py-1.5 rounded text-sm whitespace-nowrap z-10"
                    style={{
                      backgroundColor: theme.colors.background,
                      color: theme.colors.textPrimary,
                      border: `1px solid ${theme.colors.border}`,
                    }}
                  >
                    {item.label}
                  </div>
                )}
              </button>
            )
          })}

          {/* Mobile Admin Toggle */}
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            onMouseEnter={() => setHoveredItem('admin-mobile')}
            onMouseLeave={() => setHoveredItem(null)}
            className="relative flex flex-col items-center gap-1 px-4 py-2 rounded transition-all duration-200"
            style={{
              backgroundColor: isAdmin ? theme.colors.yellow : 'transparent',
            }}
          >
            <Shield
              className="w-6 h-6"
              strokeWidth={1.5}
              style={{
                color: isAdmin ? theme.colors.sidebar : theme.colors.textSecondary,
              }}
            />
            <span
              className="text-xs font-medium"
              style={{
                color: isAdmin ? theme.colors.sidebar : theme.colors.textSecondary,
              }}
            >
              Admin
            </span>

            {/* Mobile Admin Tooltip */}
            {hoveredItem === 'admin-mobile' && (
              <div
                className="absolute bottom-full mb-2 px-3 py-1.5 rounded text-sm whitespace-nowrap z-10"
                style={{
                  backgroundColor: theme.colors.background,
                  color: theme.colors.textPrimary,
                  border: `1px solid ${theme.colors.border}`,
                }}
              >
                {isAdmin ? 'Admin Mode On' : 'Admin Mode Off'}
              </div>
            )}
          </button>
        </div>
      </nav>

      {/* Spacer for mobile bottom nav */}
      <div className="md:hidden h-20" />
    </>
  )
}

export default Sidebar
