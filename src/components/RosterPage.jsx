import { useState } from 'react'
import { Plus, Edit2, Trash2, ChevronDown, UserPlus } from 'lucide-react'
import { theme, getPositionColor } from '../theme'
import { isOwnPlayer } from '../lib/session'
import AvatarUpload, { Avatar } from './AvatarUpload'

// Formation definitions for the mini preview (reused positions)
const FORMATIONS = {
  '4-4-2': {
    positions: [
      { id: 'GK', x: 50, y: 90 },
      { id: 'LB', x: 15, y: 70 },
      { id: 'CB1', x: 38, y: 73 },
      { id: 'CB2', x: 62, y: 73 },
      { id: 'RB', x: 85, y: 70 },
      { id: 'LM', x: 15, y: 45 },
      { id: 'CM1', x: 38, y: 48 },
      { id: 'CM2', x: 62, y: 48 },
      { id: 'RM', x: 85, y: 45 },
      { id: 'ST1', x: 38, y: 20 },
      { id: 'ST2', x: 62, y: 20 },
    ]
  },
  '4-3-3': {
    positions: [
      { id: 'GK', x: 50, y: 90 },
      { id: 'LB', x: 15, y: 70 },
      { id: 'CB1', x: 38, y: 73 },
      { id: 'CB2', x: 62, y: 73 },
      { id: 'RB', x: 85, y: 70 },
      { id: 'CM1', x: 25, y: 48 },
      { id: 'CM2', x: 50, y: 52 },
      { id: 'CM3', x: 75, y: 48 },
      { id: 'LW', x: 18, y: 22 },
      { id: 'ST', x: 50, y: 18 },
      { id: 'RW', x: 82, y: 22 },
    ]
  }
}

// Format date to display format (e.g., "Wednesday 21st 2026")
const formatMatchDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const dayName = days[date.getDay()]
  const dayNum = date.getDate()
  const year = date.getFullYear()

  // Add ordinal suffix
  const getOrdinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd']
    const v = n % 100
    return n + (s[(v - 20) % 10] || s[v] || s[0])
  }

  return `${dayName} ${getOrdinal(dayNum)} ${year}`
}

// Team Logo Component
const TeamLogo = ({ team, teams, size = 'md' }) => {
  const teamData = teams.find(t => t.name === team)
  const sizeClasses = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12'
  const logoUrl = teamData?.logoUrl || teamData?.logo_url

  // Helper to get initials safely
  const getInitials = (name) => {
    if (!name || name === 'TBD') return '?'
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  }

  if (logoUrl) {
    return (
      <div
        className={`${sizeClasses} rounded-lg flex items-center justify-center overflow-hidden p-1`}
        style={{ backgroundColor: theme.colors.cardBg }}
      >
        <img src={logoUrl} alt={team} className="max-w-full max-h-full object-contain" />
      </div>
    )
  }

  // Fallback to initials
  return (
    <div
      className={`${sizeClasses} rounded-lg flex items-center justify-center`}
      style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
    >
      <span className="text-white text-sm font-bold">
        {getInitials(team)}
      </span>
    </div>
  )
}

// Upcoming Game Card Component
const UpcomingGameCard = ({ match, teams = [] }) => {
  // Use new Supabase data structure (homeTeam, awayTeam direct fields)
  const homeTeam = match.homeTeam || 'TBD'
  const awayTeam = match.awayTeam || 'TBD'
  const isHome = match.venue === 'Home'

  return (
    <div
      className="rounded p-5 mb-4"
      style={{ backgroundColor: theme.colors.cardBg }}
    >
      {/* Date Badge */}
      <div
        className="inline-block px-3 py-1.5 rounded-full text-sm font-medium mb-4"
        style={{
          backgroundColor: 'rgba(127, 250, 3, 0.2)',
          color: theme.colors.green
        }}
      >
        {formatMatchDate(match.date)}
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between">
        {/* Home Team */}
        <div className="flex flex-col items-center flex-1">
          <TeamLogo team={homeTeam} teams={teams} size="md" />
          <span className="text-white text-sm font-semibold text-center mt-2">{homeTeam}</span>
          <span
            className="text-xs mt-1.5 px-2.5 py-1 rounded font-medium"
            style={{
              backgroundColor: isHome ? 'rgba(127, 250, 3, 0.2)' : 'rgba(255, 255, 255, 0.1)',
              color: isHome ? theme.colors.green : theme.colors.textSecondary
            }}
          >
            HOME
          </span>
        </div>

        {/* VS */}
        <div className="px-4">
          <span className="text-white/50 text-base font-bold">VS</span>
        </div>

        {/* Away Team */}
        <div className="flex flex-col items-center flex-1">
          <TeamLogo team={awayTeam} teams={teams} size="md" />
          <span className="text-white text-sm font-semibold text-center mt-2">{awayTeam}</span>
          <span
            className="text-xs mt-1.5 px-2.5 py-1 rounded font-medium"
            style={{
              backgroundColor: !isHome ? 'rgba(127, 250, 3, 0.2)' : 'rgba(255, 255, 255, 0.1)',
              color: !isHome ? theme.colors.green : theme.colors.textSecondary
            }}
          >
            AWAY
          </span>
        </div>
      </div>

      {/* Venue & Time */}
      {(match.venue || match.time) && (
        <div className="flex items-center justify-center mt-4 gap-3">
          {match.venue && (
            <span
              className="text-sm px-3 py-1 rounded font-medium"
              style={{
                backgroundColor: match.venue === 'Home' ? 'rgba(127, 250, 3, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                color: match.venue === 'Home' ? theme.colors.green : theme.colors.textSecondary
              }}
            >
              {match.venue}
            </span>
          )}
          {match.time && (
            <span className="text-sm" style={{ color: theme.colors.textSecondary }}>
              {match.time}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// Player Card Component
const PlayerCard = ({ player, isAdmin, canEdit, onEdit, onDelete }) => {
  const [showDropdown, setShowDropdown] = useState(false)
  const positionColor = getPositionColor(player.position)
  const teamColor = player.team === 'Cavaliers'
    ? 'rgba(3, 176, 250, 0.3)'
    : 'rgba(219, 92, 45, 0.3)'
  const teamBorderColor = player.team === 'Cavaliers'
    ? theme.colors.blue
    : theme.colors.defence

  return (
    <div
      className="rounded p-4 relative"
      style={{ backgroundColor: theme.colors.cardBg }}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <Avatar
          url={player.avatarUrl}
          name={player.name}
          size="md"
          teamColor={teamColor}
        />

        {/* Player Info */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-base truncate">{player.name}</p>

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {/* Number Badge */}
            {player.number && (
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{
                  backgroundColor: 'rgba(3, 176, 250, 0.2)',
                  color: theme.colors.blue
                }}
              >
                NO.{player.number}
              </span>
            )}

            {/* Position Badge */}
            {player.position && (
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{
                  backgroundColor: `${positionColor}33`,
                  color: positionColor
                }}
              >
                {player.position}
              </span>
            )}

            {/* Flex Badge */}
            {player.flex && (
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{
                  backgroundColor: 'rgba(167, 82, 171, 0.2)',
                  color: theme.colors.purple
                }}
              >
                FLEX
              </span>
            )}

          </div>
        </div>

        {/* Dropdown Arrow */}
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          <ChevronDown
            className={`w-4 h-4 text-white/50 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Action Buttons - Show if admin or can edit own */}
      {(isAdmin || canEdit) && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
          {/* Delete button - Admin only */}
          {isAdmin && (
            <button
              onClick={() => onDelete(player.id)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                color: '#EF4444'
              }}
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          )}
          {/* Edit button - Admin or own player */}
          <button
            onClick={() => onEdit(player)}
            className={`${isAdmin ? 'flex-1' : 'w-full'} flex items-center justify-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors`}
            style={{
              backgroundColor: 'rgba(3, 176, 250, 0.2)',
              color: theme.colors.blue
            }}
          >
            <Edit2 className="w-3 h-3" />
            Edit
          </button>
        </div>
      )}
    </div>
  )
}

// Mini Formation Preview Component
const FormationPreview = ({ formations, selectedTeam, players = [] }) => {
  const teamFormation = formations[selectedTeam]
  const formationKey = teamFormation?.system || '4-4-2'
  const formationData = FORMATIONS[formationKey] || FORMATIONS['4-4-2']

  // Helper to get player by name (formations store player names, not IDs)
  // Try exact match first, then trimmed match
  const getPlayer = (playerName) => {
    if (!playerName) return null
    const trimmedName = playerName.trim()
    // First try exact match
    let player = players.find(p => p.name === playerName)
    // If not found, try trimmed match
    if (!player) {
      player = players.find(p => p.name?.trim() === trimmedName)
    }
    return player
  }

  // Helper to get first name or short name - directly from the stored name
  const getShortName = (playerOrName) => {
    const name = typeof playerOrName === 'string' ? playerOrName : playerOrName?.name
    if (!name) return ''
    const names = name.trim().split(' ')
    // Return first name, max 8 chars
    return names[0].slice(0, 8)
  }

  // Get subs list (filter out null/empty values)
  const subs = (teamFormation?.subs || [])
    .filter(name => name) // Remove null/empty

  // Count filled positions (starters with a name assigned)
  const filledPositions = Object.values(teamFormation?.starters || {}).filter(Boolean).length

  return (
    <div
      className="rounded p-4"
      style={{ backgroundColor: theme.colors.cardBg }}
    >
      <h3 className="text-white font-medium text-base mb-3">Formation Preview</h3>
      <div className="text-center mb-2">
        <span
          className="text-lg font-bold"
          style={{ color: theme.colors.green }}
        >
          {formationKey}
        </span>
      </div>

      {/* Mini Pitch */}
      <div
        className="relative rounded overflow-hidden"
        style={{
          aspectRatio: '68 / 105',
          background: `
            repeating-linear-gradient(
              180deg,
              #3d8b40 0px,
              #3d8b40 20px,
              #4a9d4d 20px,
              #4a9d4d 40px
            )
          `,
        }}
      >
        {/* Simplified Pitch Markings */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 68 105"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Outer boundary */}
          <rect
            x="4" y="4" width="60" height="97"
            fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5"
          />
          {/* Halfway line */}
          <line
            x1="4" y1="52.5" x2="64" y2="52.5"
            stroke="rgba(255,255,255,0.4)" strokeWidth="0.5"
          />
          {/* Center circle */}
          <circle
            cx="34" cy="52.5" r="9.15"
            fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5"
          />
          {/* Top penalty area */}
          <rect
            x="13.5" y="4" width="41" height="16.5"
            fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5"
          />
          {/* Bottom penalty area */}
          <rect
            x="13.5" y="84.5" width="41" height="16.5"
            fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5"
          />
        </svg>

        {/* Player Positions */}
        {formationData.positions.map((pos) => {
          const playerName = teamFormation?.starters?.[pos.id]
          const hasPlayer = !!playerName

          return (
            <div
              key={pos.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
              }}
            >
              {/* Player dot/circle */}
              <div
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-[6px] font-bold"
                style={{
                  backgroundColor: hasPlayer
                    ? theme.colors.green
                    : 'rgba(255, 255, 255, 0.2)',
                  borderColor: hasPlayer
                    ? theme.colors.green
                    : 'rgba(255, 255, 255, 0.4)',
                  color: hasPlayer ? theme.colors.background : 'rgba(255,255,255,0.5)'
                }}
              >
                {hasPlayer ? '' : pos.id.replace(/[0-9]/g, '')}
              </div>
              {/* Player name label - show name directly from formation data */}
              {hasPlayer && (
                <span
                  className="text-[8px] font-semibold mt-0.5 px-1 rounded whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    color: theme.colors.white
                  }}
                >
                  {getShortName(playerName)}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Filled Positions Count */}
      <div className="mt-3 text-center">
        <span className="text-xs" style={{ color: theme.colors.textSecondary }}>
          {filledPositions} / 11 positions filled
        </span>
      </div>

      {/* Substitutes Section */}
      {subs.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <h4 className="text-sm font-medium mb-2" style={{ color: theme.colors.textSecondary }}>
            Substitutes ({subs.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {subs.map((subName, idx) => (
              <span
                key={idx}
                className="px-2 py-1 rounded text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(255, 200, 27, 0.2)',
                  color: theme.colors.yellow
                }}
              >
                {getShortName(subName)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Empty state for subs */}
      {subs.length === 0 && filledPositions > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <p className="text-xs text-center" style={{ color: theme.colors.textMuted }}>
            No substitutes assigned
          </p>
        </div>
      )}
    </div>
  )
}

// Main Roster Page Component
const RosterPage = ({
  players,
  setPlayers,
  matches,
  formations,
  teams = [],
  ownTeams = [],
  selectedTeam,
  setSelectedTeam,
  isAdmin,
  onAddPlayer,
  onUpdatePlayer,
  onDeletePlayer
}) => {
  const [editingPlayer, setEditingPlayer] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  // Filter players by selected team
  const filteredPlayers = players.filter(p =>
    !selectedTeam || selectedTeam === 'all' ? true : p.team === selectedTeam
  )

  // Get upcoming matches (next 3)
  const upcomingMatches = [...matches]
    .filter(m => new Date(m.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3)

  // Check if user can edit a specific player
  const canEditPlayer = (player) => {
    return isAdmin || isOwnPlayer(player.sessionId)
  }

  // Handle adding self to roster (available to all users)
  const handleAddMyself = () => {
    const teamToUse = selectedTeam && selectedTeam !== 'all' ? selectedTeam : defaultTeamName
    const newPlayer = {
      id: null, // Will be generated
      name: '',
      team: teamToUse,
      preferred: teamToUse,
      flex: false,
      number: null,
      position: null,
      avatarUrl: null,
      isNew: true
    }
    setEditingPlayer(newPlayer)
    setAvatarFile(null)
  }

  // Handle admin adding a player
  const handleAddPlayer = () => {
    const teamToUse = selectedTeam && selectedTeam !== 'all' ? selectedTeam : defaultTeamName
    const newPlayer = {
      id: null,
      name: '',
      team: teamToUse,
      preferred: teamToUse,
      flex: false,
      number: null,
      position: null,
      avatarUrl: null,
      isNew: true,
      isAdminAdd: true // Flag for admin-created player
    }
    setEditingPlayer(newPlayer)
    setAvatarFile(null)
  }

  const handleEditPlayer = (player) => {
    setEditingPlayer({ ...player, isNew: false })
    setAvatarFile(null)
  }

  const handleDeletePlayer = async (playerId) => {
    if (confirm('Remove this player?')) {
      if (onDeletePlayer) {
        await onDeletePlayer(playerId)
      } else {
        setPlayers(players.filter(p => p.id !== playerId))
      }
    }
  }

  const handleSavePlayer = async () => {
    if (!editingPlayer.name) {
      alert('Please enter your name')
      return
    }

    setIsSaving(true)

    try {
      if (editingPlayer.isNew) {
        // Adding new player
        if (onAddPlayer) {
          await onAddPlayer(editingPlayer, avatarFile)
        } else {
          const newPlayer = {
            ...editingPlayer,
            id: Date.now()
          }
          setPlayers([...players, newPlayer])
        }
      } else {
        // Updating existing player
        if (onUpdatePlayer) {
          await onUpdatePlayer(editingPlayer.id, editingPlayer, avatarFile)
        } else {
          setPlayers(players.map(p => p.id === editingPlayer.id ? editingPlayer : p))
        }
      }
      setEditingPlayer(null)
      setAvatarFile(null)
    } catch (error) {
      console.error('Error saving player:', error)
      alert('Failed to save player. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  // Get selected team data for division display
  const selectedTeamData = teams.find(t => t.name === selectedTeam)
  const teamDisplayName = selectedTeam === 'all'
    ? 'All Teams'
    : selectedTeam
  const defaultTeamName = ownTeams.length > 0 ? ownTeams[0].name : 'Cavaliers'

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT SECTION - Upcoming Games */}
          <div className="lg:col-span-3">
            <h2 className="text-white font-bold text-xl mb-4">Upcoming Game</h2>
            {upcomingMatches.length > 0 ? (
              upcomingMatches.map(match => (
                <UpcomingGameCard key={match.id} match={match} teams={teams} />
              ))
            ) : (
              <div
                className="rounded p-4 text-center"
                style={{ backgroundColor: theme.colors.cardBg }}
              >
                <p style={{ color: theme.colors.textSecondary }}>
                  No upcoming matches
                </p>
              </div>
            )}
          </div>

          {/* CENTER SECTION - Player Roster */}
          <div className="lg:col-span-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h2 className="text-white font-bold text-xl">Player Roster</h2>
                <select
                  value={selectedTeam || 'all'}
                  onChange={(e) => setSelectedTeam(e.target.value === 'all' ? null : e.target.value)}
                  className="px-3 py-1.5 rounded text-sm text-white border cursor-pointer"
                  style={{
                    backgroundColor: theme.colors.cardBg,
                    borderColor: theme.colors.border
                  }}
                >
                  <option value="all">All Teams</option>
                  {ownTeams.map(team => (
                    <option key={team.id} value={team.name}>
                      {team.name}
                    </option>
                  ))}
                </select>
                {/* Division badge */}
                {selectedTeamData?.division && (
                  <span
                    className="px-2 py-1 rounded text-xs font-medium"
                    style={{
                      backgroundColor: `${theme.colors.purple}30`,
                      color: theme.colors.purple
                    }}
                  >
                    {selectedTeamData.division}
                  </span>
                )}
              </div>
            </div>

            {/* Team Name Header with Action Buttons */}
            <div
              className="flex items-center justify-between rounded p-4 mb-4"
              style={{ backgroundColor: theme.colors.cardBg }}
            >
              <h3 className="text-white font-semibold">{teamDisplayName}</h3>
              <div className="flex gap-2">
                {/* Add Myself button - Available to all users */}
                <button
                  onClick={handleAddMyself}
                  className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors hover:opacity-90"
                  style={{
                    backgroundColor: theme.colors.yellow,
                    color: theme.colors.background
                  }}
                >
                  <UserPlus className="w-4 h-4" />
                  Add Myself
                </button>

                {/* Add Player button - Admin only */}
                {isAdmin && (
                  <button
                    onClick={handleAddPlayer}
                    className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors hover:opacity-90"
                    style={{
                      backgroundColor: theme.colors.green,
                      color: theme.colors.background
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Player
                  </button>
                )}
              </div>
            </div>

            {/* Player Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredPlayers.map(player => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  isAdmin={isAdmin}
                  canEdit={canEditPlayer(player)}
                  onEdit={handleEditPlayer}
                  onDelete={handleDeletePlayer}
                />
              ))}
            </div>

            {filteredPlayers.length === 0 && (
              <div
                className="rounded p-8 text-center"
                style={{ backgroundColor: theme.colors.cardBg }}
              >
                <p style={{ color: theme.colors.textSecondary }}>
                  No players found. Click &quot;Add Myself&quot; to join the roster!
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SECTION - Formation Preview */}
          <div className="lg:col-span-3">
            <h2 className="text-white font-bold text-xl mb-4">Formation</h2>
            <FormationPreview
              formations={formations}
              selectedTeam={selectedTeam === 'all' ? (ownTeams[0]?.name || 'Cavaliers') : selectedTeam}
              players={players}
            />
          </div>
        </div>
      </div>

      {/* Player Edit Modal */}
      {editingPlayer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div
            className="rounded p-6 max-w-md w-full border max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: theme.colors.sidebar,
              borderColor: theme.colors.border
            }}
          >
            <h3 className="text-xl font-bold text-white mb-4">
              {editingPlayer.isNew
                ? (editingPlayer.isAdminAdd ? 'Add Player' : 'Add Myself to Roster')
                : 'Edit Player'}
            </h3>

            <div className="space-y-4">
              {/* Avatar Upload */}
              <div className="flex justify-center">
                <AvatarUpload
                  currentAvatarUrl={editingPlayer.avatarUrl}
                  playerName={editingPlayer.name}
                  onAvatarChange={setAvatarFile}
                  size="lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: theme.colors.textSecondary }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={editingPlayer.name}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, name: e.target.value })}
                  className="w-full px-3 py-2 rounded text-white border"
                  style={{
                    backgroundColor: theme.colors.cardBg,
                    borderColor: theme.colors.border
                  }}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: theme.colors.textSecondary }}>
                  Preferred Shirt Number
                </label>
                <input
                  type="number"
                  value={editingPlayer.number || ''}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, number: parseInt(e.target.value) || null })}
                  className="w-full px-3 py-2 rounded text-white border"
                  style={{
                    backgroundColor: theme.colors.cardBg,
                    borderColor: theme.colors.border
                  }}
                  placeholder="Jersey number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: theme.colors.textSecondary }}>
                  Position
                </label>
                <select
                  value={editingPlayer.position || ''}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, position: e.target.value || null })}
                  className="w-full px-3 py-2 rounded text-white border"
                  style={{
                    backgroundColor: theme.colors.cardBg,
                    borderColor: theme.colors.border
                  }}
                >
                  <option value="">Select Position</option>
                  {theme.positions.map(pos => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: theme.colors.textSecondary }}>
                  Team
                </label>
                <select
                  value={editingPlayer.team}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, team: e.target.value, preferred: e.target.value })}
                  className="w-full px-3 py-2 rounded text-white border"
                  style={{
                    backgroundColor: theme.colors.cardBg,
                    borderColor: theme.colors.border
                  }}
                  disabled={!isAdmin && !editingPlayer.isNew}
                >
                  {ownTeams.map(team => (
                    <option key={team.id} value={team.name}>
                      {team.name}
                    </option>
                  ))}
                </select>
                {!isAdmin && !editingPlayer.isNew && (
                  <p className="text-xs mt-1" style={{ color: theme.colors.textMuted }}>
                    Contact an admin to change teams
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="flex"
                  checked={editingPlayer.flex}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, flex: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <label htmlFor="flex" className="text-sm" style={{ color: theme.colors.textSecondary }}>
                  Can play for both teams (Flex)
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSavePlayer}
                disabled={isSaving}
                className="flex-1 px-4 py-2 rounded font-medium transition-colors hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor: theme.colors.green,
                  color: theme.colors.background
                }}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setEditingPlayer(null); setAvatarFile(null) }}
                disabled={isSaving}
                className="flex-1 px-4 py-2 rounded font-medium transition-colors hover:bg-white/10"
                style={{
                  backgroundColor: theme.colors.cardBg,
                  color: theme.colors.white
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RosterPage
