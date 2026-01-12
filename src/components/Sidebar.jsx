import { Users, Calendar, LayoutGrid, Settings, LogIn, LogOut } from 'lucide-react'

const Sidebar = ({ activePage, setActivePage, isAdmin, setIsAdmin, ownTeams = [], club = {} }) => {
  const primaryTeam = ownTeams[0]
  const clubName = club.name || 'Donvale FC'

  const navItems = [
    { id: 'roster', label: 'Roster', icon: Users },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'formations', label: 'Formations', icon: LayoutGrid, adminOnly: true },
    { id: 'admin', label: 'Admin Panel', icon: Settings, adminOnly: true },
  ]

  const visibleNavItems = navItems.filter(item => !item.adminOnly || isAdmin)

  return (
    <>
      {/* Desktop Sidebar - Simplified */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col z-50 bg-sidebar">
        {/* Logo Section */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            {primaryTeam?.logoUrl && (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden bg-card">
                <img
                  src={primaryTeam.logoUrl}
                  alt={primaryTeam.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-sm font-bold tracking-wide leading-tight truncate text-text">
                {clubName}
              </h1>
              <p className="text-[10px] tracking-wider mt-0.5 uppercase text-text-muted">
                Football Manager
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon
              const isActive = activePage === item.id

              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActivePage(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-150 ${
                      isActive ? 'bg-accent/15' : 'hover:bg-white/5'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${isActive ? 'text-accent' : 'text-text-secondary'}`}
                      strokeWidth={1.5}
                    />
                    <span className={`text-sm font-medium ${isActive ? 'text-text' : 'text-text-secondary'}`}>
                      {item.label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Admin Login Button - Bottom */}
        <div className="p-3 border-t border-border">
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md transition-all duration-150 ${
              isAdmin
                ? 'bg-accent text-bg'
                : 'bg-white/5 hover:bg-white/10 text-text-secondary'
            }`}
          >
            {isAdmin ? (
              <>
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Log Out</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span className="text-sm font-medium">Admin Log In</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-sidebar">
        <div className="flex items-center justify-around py-2 px-2 safe-area-inset-bottom">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-md transition-all ${
                  isActive ? 'bg-accent/15' : ''
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? 'text-accent' : 'text-text-secondary'}`}
                  strokeWidth={1.5}
                />
                <span className={`text-[10px] font-medium ${isActive ? 'text-text' : 'text-text-secondary'}`}>
                  {item.label.split(' ')[0]}
                </span>
              </button>
            )
          })}

          {/* Mobile Admin Button */}
          <button
            onClick={() => setIsAdmin(!isAdmin)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-md transition-all ${
              isAdmin ? 'bg-accent' : ''
            }`}
          >
            {isAdmin ? (
              <LogOut className="w-5 h-5 text-bg" strokeWidth={1.5} />
            ) : (
              <LogIn className="w-5 h-5 text-text-secondary" strokeWidth={1.5} />
            )}
            <span className={`text-[10px] font-medium ${isAdmin ? 'text-bg' : 'text-text-secondary'}`}>
              {isAdmin ? 'Logout' : 'Admin'}
            </span>
          </button>
        </div>
      </nav>

      {/* Spacer for mobile bottom nav */}
      <div className="md:hidden h-16" />
    </>
  )
}

export default Sidebar
