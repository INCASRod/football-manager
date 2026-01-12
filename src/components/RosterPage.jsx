import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, UserPlus, ChevronLeft, ChevronRight, Settings, ChevronDown } from 'lucide-react'
import { theme, getPositionColor } from '../theme' // theme needed for positions list
import { isOwnPlayer } from '../lib/session'
import AvatarUpload, { Avatar } from './AvatarUpload'
import Dropdown from './Dropdown'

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

// Format date to display format (e.g., "Saturday 17th January 2026")
const formatMatchDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const dayName = days[date.getDay()]
  const monthName = months[date.getMonth()]
  const dayNum = date.getDate()
  const year = date.getFullYear()

  // Add ordinal suffix
  const getOrdinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd']
    const v = n % 100
    return n + (s[(v - 20) % 10] || s[v] || s[0])
  }

  return `${dayName} ${getOrdinal(dayNum)} ${monthName} ${year}`
}

// Format time to 12hr format (e.g., "1:00 PM")
const formatTime = (timeString) => {
  if (!timeString) return ''
  const [hours, minutes] = timeString.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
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
      <div className={`${sizeClasses} rounded-lg flex items-center justify-center overflow-hidden p-1 bg-card`}>
        <img src={logoUrl} alt={team} className="max-w-full max-h-full object-contain" />
      </div>
    )
  }

  // Fallback to initials
  return (
    <div className={`${sizeClasses} rounded-lg flex items-center justify-center bg-white/10`}>
      <span className="text-white text-sm font-bold">{getInitials(team)}</span>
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
    <div className="rounded p-5 mb-4 bg-card">
      {/* Date Badge */}
      <div className="inline-block px-3 py-1.5 rounded-full text-sm font-medium mb-4 bg-green/20 text-green">
        {formatMatchDate(match.date)}
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between">
        {/* Home Team */}
        <div className="flex flex-col items-center flex-1">
          <TeamLogo team={homeTeam} teams={teams} size="md" />
          <span className="text-white text-sm font-semibold text-center mt-2">{homeTeam}</span>
          <span className={`text-xs mt-1.5 px-2.5 py-1 rounded font-medium ${isHome ? 'bg-green/20 text-green' : 'bg-white/10 text-text-secondary'}`}>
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
          <span className={`text-xs mt-1.5 px-2.5 py-1 rounded font-medium ${!isHome ? 'bg-green/20 text-green' : 'bg-white/10 text-text-secondary'}`}>
            AWAY
          </span>
        </div>
      </div>

      {/* Venue & Time */}
      {(match.venue || match.time) && (
        <div className="flex items-center justify-center mt-4 gap-3">
          {match.venue && (
            <span className={`text-sm px-3 py-1 rounded font-medium ${match.venue === 'Home' ? 'bg-green/20 text-green' : 'bg-white/10 text-text-secondary'}`}>
              {match.venue}
            </span>
          )}
          {match.time && (
            <span className="text-sm text-text-secondary">{match.time}</span>
          )}
        </div>
      )}
    </div>
  )
}

// Player Card Component
const PlayerCard = ({ player, isAdmin, onEdit, onDelete }) => {
  const [showDropdown, setShowDropdown] = useState(false)
  const positionColor = getPositionColor(player.position)
  const teamColor = player.team === 'Cavaliers'
    ? 'rgba(3, 176, 250, 0.3)'
    : 'rgba(219, 92, 45, 0.3)'

  return (
    <div className="rounded p-4 relative bg-card">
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
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue/20 text-blue">
                NO.{player.number}
              </span>
            )}

            {/* Position Badge */}
            {player.position && (
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{ backgroundColor: `${positionColor}33`, color: positionColor }}
              >
                {player.position}
              </span>
            )}

            {/* Flex Badge */}
            {player.flex && (
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple/20 text-purple">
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
          <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Action Buttons - Admin only */}
      {isAdmin && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
          <button
            onClick={() => onDelete(player.id)}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors bg-red-500/20 text-red-500"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
          <button
            onClick={() => onEdit(player)}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors bg-blue/20 text-blue"
          >
            <Edit2 className="w-3 h-3" />
            Edit
          </button>
        </div>
      )}
    </div>
  )
}

// Mini Formation Preview Component - Now match-centric
const FormationPreview = ({ matchFormation, players = [], isAdmin, onEditFormation }) => {
  const formationKey = matchFormation?.system || '4-4-2'
  const formationData = FORMATIONS[formationKey] || FORMATIONS['4-4-2']

  // Helper to get first name or short name
  const getShortName = (playerOrName) => {
    const name = typeof playerOrName === 'string' ? playerOrName : playerOrName?.name
    if (!name) return ''
    const names = name.trim().split(' ')
    return names[0].slice(0, 8)
  }

  // Get subs list (filter out null/empty values)
  const subs = (matchFormation?.subs || []).filter(name => name)

  // Count filled positions
  const filledPositions = Object.values(matchFormation?.starters || {}).filter(Boolean).length

  return (
    <div className="rounded p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-medium text-base">Match Formation</h3>
        {isAdmin && onEditFormation && (
          <button
            onClick={onEditFormation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors bg-green/20 text-green"
          >
            <Settings className="w-3 h-3" />
            Edit
          </button>
        )}
      </div>
      <div className="text-center mb-2">
        <span className="text-lg font-bold text-green">{formationKey}</span>
      </div>

      {/* Mini Pitch */}
      <div
        className="relative rounded overflow-hidden"
        style={{
          aspectRatio: '68 / 105',
          background: `repeating-linear-gradient(180deg, #3d8b40 0px, #3d8b40 20px, #4a9d4d 20px, #4a9d4d 40px)`,
        }}
      >
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 68 105" preserveAspectRatio="xMidYMid slice">
          <rect x="4" y="4" width="60" height="97" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <line x1="4" y1="52.5" x2="64" y2="52.5" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <circle cx="34" cy="52.5" r="9.15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <rect x="13.5" y="4" width="41" height="16.5" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
          <rect x="13.5" y="84.5" width="41" height="16.5" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.5" />
        </svg>

        {formationData.positions.map((pos) => {
          const playerName = matchFormation?.starters?.[pos.id]
          const hasPlayer = !!playerName

          return (
            <div
              key={pos.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[6px] font-bold ${
                  hasPlayer ? 'bg-green border-green text-bg' : 'bg-white/20 border-white/40 text-white/50'
                }`}
              >
                {hasPlayer ? '' : pos.id.replace(/[0-9]/g, '')}
              </div>
              {hasPlayer && (
                <span className="text-[8px] font-semibold mt-0.5 px-1 rounded whitespace-nowrap bg-black/60 text-white">
                  {getShortName(playerName)}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3 text-center">
        <span className="text-xs text-text-secondary">{filledPositions} / 11 positions filled</span>
      </div>

      {subs.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <h4 className="text-sm font-medium mb-2 text-text-secondary">Substitutes ({subs.length})</h4>
          <div className="flex flex-wrap gap-1.5">
            {subs.map((subName, idx) => (
              <span key={idx} className="px-2 py-1 rounded text-xs font-medium bg-accent/20 text-accent">
                {getShortName(subName)}
              </span>
            ))}
          </div>
        </div>
      )}

      {subs.length === 0 && filledPositions > 0 && (
        <div className="mt-4 pt-3 border-t border-white/10">
          <p className="text-xs text-center text-text-muted">No substitutes assigned</p>
        </div>
      )}
    </div>
  )
}

// Match Availability View Component
const MatchAvailabilityView = ({ match, players, teams, ownTeams, isAdmin, onEditFormation }) => {
  // Determine the own team in this match
  const matchTeam = ownTeams.find(t => t.name === match?.homeTeam)?.name
    || ownTeams.find(t => t.name === match?.awayTeam)?.name
    || ''

  const teamPlayers = players.filter(p => p.team === matchTeam)
  const availability = match?.availability || {}

  const availablePlayers = teamPlayers.filter(p => availability[p.id] === 'available')
  const unavailablePlayers = teamPlayers.filter(p => availability[p.id] === 'unavailable')
  const pendingPlayers = teamPlayers.filter(p => !availability[p.id])

  const opponent = match?.homeTeam === matchTeam ? match?.awayTeam : match?.homeTeam

  return (
    <div className="space-y-4">
      {/* Match Header */}
      <div className="rounded p-4 bg-card">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium px-2 py-1 rounded bg-green/20 text-green">
            {formatMatchDate(match?.date)}
          </span>
          <span className="text-xs text-text-muted">
            {match?.venue} {match?.time && `• ${formatTime(match?.time)}`}
          </span>
        </div>
        <p className="text-white font-bold text-lg">{matchTeam} vs {opponent}</p>
      </div>

      {/* Availability Columns */}
      <div className="grid grid-cols-3 gap-3">
        {/* Available */}
        <div className="rounded p-3 bg-card">
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-green">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Available ({availablePlayers.length})
          </h4>
          <div className="space-y-1 max-h-[200px] overflow-y-auto">
            {availablePlayers.map(player => (
              <div key={player.id} className="text-sm text-white/90 py-1 border-b border-white/5 last:border-0">
                {player.name}
              </div>
            ))}
            {availablePlayers.length === 0 && (
              <p className="text-xs text-text-muted">None</p>
            )}
          </div>
        </div>

        {/* Unavailable */}
        <div className="rounded p-3 bg-card">
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-red-500">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Unavailable ({unavailablePlayers.length})
          </h4>
          <div className="space-y-1 max-h-[200px] overflow-y-auto">
            {unavailablePlayers.map(player => (
              <div key={player.id} className="text-sm text-white/50 py-1 border-b border-white/5 last:border-0">
                {player.name}
              </div>
            ))}
            {unavailablePlayers.length === 0 && (
              <p className="text-xs text-text-muted">None</p>
            )}
          </div>
        </div>

        {/* Pending */}
        <div className="rounded p-3 bg-card">
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-accent">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            Pending ({pendingPlayers.length})
          </h4>
          <div className="space-y-1 max-h-[200px] overflow-y-auto">
            {pendingPlayers.map(player => (
              <div key={player.id} className="text-sm text-white/70 py-1 border-b border-white/5 last:border-0">
                {player.name}
              </div>
            ))}
            {pendingPlayers.length === 0 && (
              <p className="text-xs text-text-muted">None</p>
            )}
          </div>
        </div>
      </div>

      {/* Formation Preview */}
      <FormationPreview
        matchFormation={match?.formation}
        players={players}
        isAdmin={isAdmin}
        onEditFormation={() => onEditFormation && onEditFormation(match?.id)}
      />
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
  selectedMatchId,
  setSelectedMatchId,
  isAdmin,
  onAddPlayer,
  onUpdatePlayer,
  onDeletePlayer,
  onEditFormation
}) => {
  const [editingPlayer, setEditingPlayer] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [viewMode, setViewMode] = useState('match') // 'match' or 'roster'

  // Auto-select first team if none selected
  useEffect(() => {
    if (!selectedTeam && ownTeams.length > 0) {
      setSelectedTeam(ownTeams[0].name)
    }
  }, [selectedTeam, ownTeams, setSelectedTeam])

  // Filter players by selected team (no "all" option anymore)
  const filteredPlayers = players.filter(p => p.team === selectedTeam)

  // Get upcoming matches for own teams
  const upcomingMatches = matches
    .filter(m => {
      const isOwnTeamMatch = ownTeams.some(t => t.name === m.homeTeam || t.name === m.awayTeam)
      const isUpcoming = new Date(m.date) >= new Date(new Date().setHours(0, 0, 0, 0))
      return isOwnTeamMatch && isUpcoming
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  // Auto-select first match if none selected
  useEffect(() => {
    if (!selectedMatchId && upcomingMatches.length > 0) {
      setSelectedMatchId(upcomingMatches[0].id)
    }
  }, [selectedMatchId, upcomingMatches, setSelectedMatchId])

  // Get current match index for cycling
  const currentMatchIndex = upcomingMatches.findIndex(m => m.id === selectedMatchId)
  const selectedMatch = upcomingMatches[currentMatchIndex] || upcomingMatches[0]

  const cycleMatch = (direction) => {
    if (upcomingMatches.length === 0) return
    const newIndex = (currentMatchIndex + direction + upcomingMatches.length) % upcomingMatches.length
    setSelectedMatchId(upcomingMatches[newIndex].id)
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
    <div className="min-h-screen p-6 bg-bg">
      <div className="max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT SECTION - Match View with Cycling */}
          <div className="lg:col-span-3">
            {/* Match Cycling Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold text-xl">Match Roster</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => cycleMatch(-1)}
                  disabled={upcomingMatches.length <= 1}
                  className="p-1.5 rounded transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <span className="text-sm text-text-secondary">
                  {currentMatchIndex + 1} / {upcomingMatches.length}
                </span>
                <button
                  onClick={() => cycleMatch(1)}
                  disabled={upcomingMatches.length <= 1}
                  className="p-1.5 rounded transition-colors hover:bg-white/10 disabled:opacity-30"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {upcomingMatches.length > 0 && selectedMatch ? (
              <MatchAvailabilityView
                match={selectedMatch}
                players={players}
                teams={teams}
                ownTeams={ownTeams}
                isAdmin={isAdmin}
                onEditFormation={onEditFormation}
              />
            ) : (
              <div className="rounded p-4 text-center bg-card">
                <p className="text-text-secondary">
                  No upcoming matches. Create matches in the Schedule page.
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
                <Dropdown
                  options={ownTeams.map(team => ({
                    value: team.name,
                    label: team.name,
                    logo: team.logoUrl
                  }))}
                  value={selectedTeam}
                  onChange={setSelectedTeam}
                  placeholder="Select Team"
                />
                {/* Division badge */}
                {selectedTeamData?.division && (
                  <span className="px-2 py-1 rounded text-xs font-medium bg-purple/30 text-purple">
                    {selectedTeamData.division}
                  </span>
                )}
              </div>
            </div>

            {/* Team Name Header with Action Buttons */}
            <div className="flex items-center justify-between rounded p-4 mb-4 bg-card">
              <h3 className="text-white font-semibold">{teamDisplayName}</h3>
              <div className="flex gap-2">
                {/* Add Myself button - Available to all users */}
                <button
                  onClick={handleAddMyself}
                  className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors hover:opacity-90 bg-accent text-bg"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Myself
                </button>

                {/* Add Player button - Admin only */}
                {isAdmin && (
                  <button
                    onClick={handleAddPlayer}
                    className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors hover:opacity-90 bg-green text-bg"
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
                  onEdit={handleEditPlayer}
                  onDelete={handleDeletePlayer}
                />
              ))}
            </div>

            {filteredPlayers.length === 0 && (
              <div className="rounded p-8 text-center bg-card">
                <p className="text-text-secondary">
                  No players found. Click &quot;Add Myself&quot; to join the roster!
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SECTION - Upcoming Games List */}
          <div className="lg:col-span-3">
            <h2 className="text-white font-bold text-xl mb-4">Upcoming Games</h2>
            {upcomingMatches.length > 0 ? (
              <div className="space-y-3">
                {upcomingMatches.slice(0, 5).map((match, idx) => {
                  const matchTeam = ownTeams.find(t => t.name === match.homeTeam)?.name
                    || ownTeams.find(t => t.name === match.awayTeam)?.name
                  const opponent = match.homeTeam === matchTeam ? match.awayTeam : match.homeTeam
                  const isSelected = match.id === selectedMatchId

                  return (
                    <button
                      key={match.id}
                      onClick={() => setSelectedMatchId(match.id)}
                      className={`w-full p-3 rounded text-left transition-all border ${
                        isSelected ? 'border-green-500 bg-green/15' : 'border-transparent bg-card'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-green/20 text-green">
                          {formatMatchDate(match.date)}
                        </span>
                        {idx === 0 && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-accent text-bg">
                            NEXT
                          </span>
                        )}
                      </div>
                      <p className="text-white font-semibold text-sm">{matchTeam} vs {opponent}</p>
                      <p className="text-xs mt-0.5 text-text-muted">
                        {match.venue} {match.time && `• ${formatTime(match.time)}`}
                      </p>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="rounded p-4 text-center bg-card">
                <p className="text-text-secondary">No upcoming matches</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Player Edit Modal */}
      {editingPlayer && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="rounded p-6 max-w-md w-full border max-h-[90vh] overflow-y-auto bg-sidebar border-border">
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
                <label className="block text-sm font-medium mb-1 text-text-secondary">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editingPlayer.name}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, name: e.target.value })}
                  className="w-full px-3 py-2 rounded text-white border bg-card border-border"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-text-secondary">
                  Preferred Shirt Number
                </label>
                <input
                  type="number"
                  value={editingPlayer.number || ''}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, number: parseInt(e.target.value) || null })}
                  className="w-full px-3 py-2 rounded text-white border bg-card border-border"
                  placeholder="Jersey number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-text-secondary">
                  Position
                </label>
                <select
                  value={editingPlayer.position || ''}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, position: e.target.value || null })}
                  className="w-full px-3 py-2 rounded text-white border bg-card border-border"
                >
                  <option value="">Select Position</option>
                  {theme.positions.map(pos => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-text-secondary">
                  Team
                </label>
                <select
                  value={editingPlayer.team}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, team: e.target.value, preferred: e.target.value })}
                  className="w-full px-3 py-2 rounded text-white border bg-card border-border"
                  disabled={!isAdmin && !editingPlayer.isNew}
                >
                  {ownTeams.map(team => (
                    <option key={team.id} value={team.name}>
                      {team.name}
                    </option>
                  ))}
                </select>
                {!isAdmin && !editingPlayer.isNew && (
                  <p className="text-xs mt-1 text-text-muted">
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
                <label htmlFor="flex" className="text-sm text-text-secondary">
                  Can play for both teams (Flex)
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSavePlayer}
                disabled={isSaving}
                className="flex-1 px-4 py-2 rounded font-medium transition-colors hover:opacity-90 disabled:opacity-50 bg-green text-bg"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setEditingPlayer(null); setAvatarFile(null) }}
                disabled={isSaving}
                className="flex-1 px-4 py-2 rounded font-medium transition-colors hover:bg-white/10 bg-card text-white"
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
