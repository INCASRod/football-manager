# Changelog

All notable changes to the Donvale Football Manager will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-01-09

### Added
- **Club Settings**: New section in Admin Panel to set your club name (Club > Team > Players hierarchy)
- **Custom Dropdown Component**: New styled dropdown with team logos, checkmarks for selection
- **Home Team Logo in Sidebar**: Primary team logo now displays in the sidebar header
- **Match-Centric Architecture**: Complete redesign where MATCHES array becomes the single source of truth
- **Match-Specific Formations**: Formations now stored per-match instead of per-team, allowing different lineups for each game
- **Roster Match Cycling**: Navigate between matches with Previous/Next controls to see availability per game
- **Formation-Availability Integration**: Formation Manager now shows player availability status when building lineups
- **Connected Workflow**: Direct navigation from Roster "Edit Formation" to Formation Manager for specific match

### Changed
- **Sidebar**: Simplified design with "Admin Log In" button at bottom (changes to "Log Out" when logged in)
- **Team Dropdown**: Removed "All Teams" option - now only shows your own teams with logos
- **Roster Page**: Transformed from static player list to match-centric view showing Available/Unavailable/Maybe columns
- **Formation Manager**: Now requires selecting a specific match before building lineup
- **Data Flow**: Availability marked in Schedule flows through to Roster and Formation Manager automatically
- **Admin UX**: Can see availability while building formations, preventing assignment of unavailable players

### Improved
- Single source of truth eliminates duplicate/conflicting data
- Logical user journey: Schedule -> Mark availability -> Build formation -> View in Roster
- Better player experience seeing formations for matches they're available for
- Real-time updates when availability changes

### Fixed
- **Date Display**: Now shows full date with month (e.g., "Saturday 17th January 2026")
- **Time Format**: Changed from 24hr (13:00:00) to 12hr format (1:00 PM)
- **Dropdown Styling**: Improved team selector dropdown with better contrast and selection indicators

### Technical
- Applied YAGNI, KISS, SOLID, DRY principles throughout refactor
- Centralized match state management
- Improved component communication patterns
- Added `formation` JSONB column support in matches table

---

## [1.0.0] - 2025-01-08

### Added
- Initial release of Donvale Football Manager
- **Roster Page**: View and manage team players with drag-drop functionality
  - Add/edit players with avatar, name, number, position
  - Flex player support for multi-team assignments
  - Mini formation preview (read-only)
  - Filter by team dropdown
- **Schedule Page**: Calendar and list views for match management
  - Create/edit/delete matches (admin)
  - Player availability marking (trust-based, any user)
  - Team filtering
  - Availability statistics per match
- **Formation Manager**: 3D pitch formation builder (admin-only)
  - 26 formation systems (Defensive, Balanced, Attacking, Unconventional)
  - Drag-drop player placement
  - Substitute management
  - Real-time position updates
- **Admin Page**: Team CRUD management
  - Upload team logos
  - Set home/away teams
  - Configure divisions
- **Supabase Integration**: Real-time sync across all clients
  - PostgreSQL change subscriptions
  - Optimistic UI updates
  - Fallback to localStorage if offline
- **Session Management**: Browser-based player identification
- **Admin Authentication**: PIN-based admin access
- **Responsive Design**: Mobile-friendly sidebar navigation
- **Albert Sans Font**: Modern typography
- Team logos in roster display
