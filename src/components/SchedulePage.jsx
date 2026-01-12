import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2, Check, X, Calendar, Clock, MapPin, Edit2, Users, ChevronDown, ChevronUp } from 'lucide-react'
import { getSessionId } from '../lib/session'
import Dropdown from './Dropdown'

const SchedulePage = ({
  matches = [],
  addMatch: addMatchProp,
  updateMatch: updateMatchProp,
  deleteMatch: deleteMatchProp,
  setAvailability: setAvailabilityProp,
  players = [],
  teams = [],
  selectedTeam,
  setSelectedTeam,
  isAdmin = false
}) => {
  const [viewMode, setViewMode] = useState('list')
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [editingMatch, setEditingMatch] = useState(null)
  const [expandedMatch, setExpandedMatch] = useState(null)
  const [saving, setSaving] = useState(false)

  // Form state for add/edit modal
  const [matchForm, setMatchForm] = useState({
    title: '',
    homeTeam: '',
    awayTeam: '',
    date: '',
    time: '',
    venue: 'Home'
  })

  // Get current user's player (for availability)
  const sessionId = getSessionId()
  const currentUserPlayer = players.find(p => p.sessionId === sessionId)

  // Get filtered matches based on selected team
  const filteredMatches = useMemo(() => {
    if (!selectedTeam || selectedTeam === 'all') return matches
    return matches.filter(
      match => match.homeTeam === selectedTeam || match.awayTeam === selectedTeam
    )
  }, [matches, selectedTeam])

  // Sort matches by date
  const sortedMatches = useMemo(() => {
    return [...filteredMatches].sort((a, b) => {
      if (!a.date) return 1
      if (!b.date) return -1
      return new Date(a.date) - new Date(b.date)
    })
  }, [filteredMatches])

  // Helper to format date as YYYY-MM-DD in local time (avoids timezone issues)
  const formatDateLocal = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Upcoming matches (from today)
  const upcomingMatches = useMemo(() => {
    const today = formatDateLocal(new Date())
    return sortedMatches.filter(m => m.date >= today)
  }, [sortedMatches])

  // Past matches
  const pastMatches = useMemo(() => {
    const today = formatDateLocal(new Date())
    return sortedMatches.filter(m => m.date < today).reverse()
  }, [sortedMatches])

  // Calendar helpers
  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()
    return { daysInMonth, startingDay, year, month }
  }

  const getMatchesForDate = (date) => {
    const dateStr = formatDateLocal(date)
    // Calendar shows ALL matches (global for club)
    return matches.filter(match => match.date === dateStr)
  }

  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(newDate.getMonth() + direction)
      return newDate
    })
  }

  const formatMonthYear = (date) => {
    return date.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })
  }

  // Open modal for new match
  const handleAddMatch = () => {
    setMatchForm({
      title: '',
      homeTeam: teams[0]?.name || '',
      awayTeam: '',
      date: new Date().toISOString().split('T')[0],
      time: '15:00',
      venue: 'Home'
    })
    setEditingMatch(null)
    setShowMatchModal(true)
  }

  // Open modal for editing
  const handleEditMatch = (match) => {
    setMatchForm({
      title: match.title || '',
      homeTeam: match.homeTeam || '',
      awayTeam: match.awayTeam || '',
      date: match.date || '',
      time: match.time || '',
      venue: match.venue || 'Home'
    })
    setEditingMatch(match)
    setShowMatchModal(true)
  }

  // Save match (add or update)
  const handleSaveMatch = async () => {
    setSaving(true)
    try {
      if (editingMatch) {
        await updateMatchProp(editingMatch.id, matchForm)
      } else {
        await addMatchProp(matchForm)
      }
      setShowMatchModal(false)
      setEditingMatch(null)
    } catch (err) {
      console.error('Error saving match:', err)
      alert('Failed to save match. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Delete match
  const handleDeleteMatch = async (matchId) => {
    if (confirm('Are you sure you want to delete this match?')) {
      try {
        await deleteMatchProp(matchId)
      } catch (err) {
        console.error('Error deleting match:', err)
        alert('Failed to delete match.')
      }
    }
  }

  // Set availability
  const handleSetAvailability = async (matchId, playerId, status) => {
    try {
      await setAvailabilityProp(matchId, playerId, status)
    } catch (err) {
      console.error('Error setting availability:', err)
    }
  }

  // Get own team names
  const ownTeamNames = useMemo(() => {
    return teams.filter(t => t.isOwnTeam).map(t => t.name)
  }, [teams])

  // Get team players for a match (only from own teams)
  const getTeamPlayers = (match) => {
    // If no own teams configured, show all players
    if (ownTeamNames.length === 0) {
      return players
    }

    if (!selectedTeam || selectedTeam === 'all') {
      // Show players from all own teams (or all players if no team filter)
      return players.filter(p => ownTeamNames.includes(p.team) || p.flex)
    }
    return players.filter(p => p.team === selectedTeam || p.preferred === selectedTeam || p.flex)
  }

  // Get availability stats for a match
  const getAvailabilityStats = (match) => {
    const teamPlayers = getTeamPlayers(match)
    const available = teamPlayers.filter(p => match.availability?.[p.id] === 'available').length
    const unavailable = teamPlayers.filter(p => match.availability?.[p.id] === 'unavailable').length
    const pending = teamPlayers.length - available - unavailable
    return { available, unavailable, pending, total: teamPlayers.length }
  }

  // Team logo component
  const TeamLogo = ({ team, size = 'md' }) => {
    const teamData = teams.find(t => t.name === team)
    const sizeClasses = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8'
    const logoUrl = teamData?.logoUrl || teamData?.logo

    if (logoUrl) {
      return (
        <div className={`${sizeClasses} rounded flex items-center justify-center overflow-hidden p-0.5 bg-card`}>
          <img src={logoUrl} alt={team} className="max-w-full max-h-full object-contain" />
        </div>
      )
    }

    return (
      <div className={`${sizeClasses} rounded flex items-center justify-center bg-card`}>
        <span className="text-xs font-bold text-text-muted">
          {team ? team.charAt(0).toUpperCase() : '?'}
        </span>
      </div>
    )
  }

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD'
    return new Date(dateStr).toLocaleDateString('en-AU', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
  }

  // Format time for display
  const formatTime = (timeStr) => {
    if (!timeStr) return ''
    const [hours, minutes] = timeStr.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  // Render match card
  const renderMatchCard = (match, isPast = false) => {
    const stats = getAvailabilityStats(match)
    const isExpanded = expandedMatch === match.id
    const teamPlayers = getTeamPlayers(match)
    const myAvailability = currentUserPlayer ? match.availability?.[currentUserPlayer.id] : null

    return (
      <div key={match.id} className="rounded overflow-hidden bg-card border border-border">
        {/* Match Header */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-text">{match.title || 'Match'}</h3>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-sm">{formatDate(match.date)}</span>
                </div>
                {match.time && (
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-sm">{formatTime(match.time)}</span>
                  </div>
                )}
                {match.venue && (
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="text-sm">{match.venue}</span>
                  </div>
                )}
              </div>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEditMatch(match)}
                  className="p-2 rounded transition-colors hover:bg-white/10 text-text-secondary"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteMatch(match.id)}
                  className="p-2 rounded transition-colors hover:bg-red-500/20 text-unavailable"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Teams Display */}
          <div className="flex items-center justify-between gap-4 py-3 px-4 rounded bg-bg">
            <div className="flex items-center gap-3 flex-1">
              <TeamLogo team={match.homeTeam} size="lg" />
              <span className="font-medium text-text">{match.homeTeam || 'TBD'}</span>
            </div>
            <div className="px-4 py-1 rounded bg-card">
              <span className="text-sm font-medium text-text-muted">VS</span>
            </div>
            <div className="flex items-center gap-3 flex-1 justify-end">
              <span className="font-medium text-text">{match.awayTeam || 'TBD'}</span>
              <TeamLogo team={match.awayTeam} size="lg" />
            </div>
          </div>

          {/* Availability Stats */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-available" />
                <span className="text-sm text-text-secondary">{stats.available} available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-unavailable" />
                <span className="text-sm text-text-secondary">{stats.unavailable} unavailable</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-text-muted" />
                <span className="text-sm text-text-secondary">{stats.pending} pending</span>
              </div>
            </div>
            <button
              onClick={() => setExpandedMatch(isExpanded ? null : match.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded transition-colors hover:bg-white/10 text-accent"
            >
              <Users className="w-4 h-4" />
              <span className="text-sm font-medium">{isExpanded ? 'Hide' : 'View'} Availability</span>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expanded Availability Section */}
        {isExpanded && (
          <div className="border-t border-border px-4 py-4 bg-bg">
            {/* All players grid - anyone can edit any player (trust-based) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {teamPlayers.map(player => {
                const availability = match.availability?.[player.id]

                return (
                  <div key={player.id} className="p-3 rounded bg-card">
                    {/* Player Name */}
                    <p className="text-sm font-medium mb-2 truncate text-text">{player.name}</p>
                    {/* Availability Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSetAvailability(match.id, player.id, 'available')}
                        className={`flex-1 py-2 rounded flex items-center justify-center gap-1.5 transition-all text-sm font-medium ${
                          availability === 'available' ? 'bg-available text-white' : 'bg-white/10 text-text-muted'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleSetAvailability(match.id, player.id, 'unavailable')}
                        className={`flex-1 py-2 rounded flex items-center justify-center gap-1.5 transition-all text-sm font-medium ${
                          availability === 'unavailable' ? 'bg-unavailable text-white' : 'bg-white/10 text-text-muted'
                        }`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {teamPlayers.length === 0 && (
              <p className="text-center py-4 text-text-muted">
                No players found. Add players in the Roster page first.
              </p>
            )}
          </div>
        )}
      </div>
    )
  }

  // Render calendar view
  const renderCalendarView = () => {
    const { daysInMonth, startingDay, year, month } = getDaysInMonth(currentMonth)
    const days = []
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    for (let i = 0; i < startingDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 rounded bg-white/5" />
      )
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dayMatches = getMatchesForDate(date)
      const isToday = new Date().toDateString() === date.toDateString()

      days.push(
        <div
          key={day}
          className={`h-24 p-2 rounded overflow-hidden bg-card border border-border ${isToday ? 'ring-2 ring-available' : ''}`}
        >
          <div className={`text-sm font-medium mb-1 ${isToday ? 'text-available' : 'text-text-secondary'}`}>
            {day}
          </div>
          <div className="space-y-1 overflow-y-auto max-h-14">
            {dayMatches.map(match => (
              <div
                key={match.id}
                onClick={() => {
                  setViewMode('list')
                  setExpandedMatch(match.id)
                }}
                className="text-xs px-1.5 py-1 rounded truncate cursor-pointer transition-colors bg-accent/30 text-accent"
                title={match.title}
              >
                {match.homeTeam || 'TBD'} vs {match.awayTeam || 'TBD'}
              </div>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="rounded p-4 bg-card border border-border">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigateMonth(-1)} className="p-2 rounded transition-colors hover:bg-white/10">
            <ChevronLeft className="w-5 h-5 text-text" />
          </button>
          <h3 className="text-xl font-semibold text-text">{formatMonthYear(currentMonth)}</h3>
          <button onClick={() => navigateMonth(1)} className="p-2 rounded transition-colors hover:bg-white/10">
            <ChevronRight className="w-5 h-5 text-text" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-medium py-2 text-text-muted">{day}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">{days}</div>
      </div>
    )
  }

  // Render list view
  const renderListView = () => {
    if (sortedMatches.length === 0) {
      return (
        <div className="rounded p-8 text-center bg-card border border-border">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-text-muted" />
          <p className="text-text-secondary">No matches scheduled</p>
          {isAdmin && (
            <p className="text-sm mt-2 text-text-muted">
              Click &quot;Add Match&quot; to create a new match
            </p>
          )}
        </div>
      )
    }

    return (
      <div className="space-y-6">
        {/* Upcoming Matches */}
        {upcomingMatches.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4 text-text">
              Upcoming Matches ({upcomingMatches.length})
            </h2>
            <div className="space-y-4">
              {upcomingMatches.map(match => renderMatchCard(match))}
            </div>
          </div>
        )}

        {/* Past Matches */}
        {pastMatches.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4 text-text-muted">
              Past Matches ({pastMatches.length})
            </h2>
            <div className="space-y-4 opacity-75">
              {pastMatches.map(match => renderMatchCard(match, true))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Add/Edit Match Modal
  const renderMatchModal = () => {
    if (!showMatchModal) return null

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        onClick={() => setShowMatchModal(false)}
      >
        <div
          className="w-full max-w-md rounded p-6 bg-sidebar"
          onClick={e => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold mb-6 text-accent">
            {editingMatch ? 'Edit Match' : 'Add New Match'}
          </h2>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Match Title
              </label>
              <input
                type="text"
                value={matchForm.title}
                onChange={e => setMatchForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Round 1 - Season Opener"
                className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
              />
            </div>

            {/* Teams Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Home Team</label>
                <select
                  value={matchForm.homeTeam}
                  onChange={e => setMatchForm(prev => ({ ...prev, homeTeam: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
                >
                  <option value="">Select Team</option>
                  {teams.map(team => (
                    <option key={team.id} value={team.name}>{team.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Away Team</label>
                <select
                  value={matchForm.awayTeam}
                  onChange={e => setMatchForm(prev => ({ ...prev, awayTeam: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
                >
                  <option value="">Select Team</option>
                  {teams.map(team => (
                    <option key={team.id} value={team.name}>{team.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date and Time Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Date</label>
                <input
                  type="date"
                  value={matchForm.date}
                  onChange={e => setMatchForm(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Time</label>
                <input
                  type="time"
                  value={matchForm.time}
                  onChange={e => setMatchForm(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
                />
              </div>
            </div>

            {/* Venue */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">Venue</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setMatchForm(prev => ({ ...prev, venue: 'Home' }))}
                  className={`flex-1 py-2 rounded text-sm font-medium transition-colors ${
                    matchForm.venue === 'Home' ? 'bg-accent text-bg' : 'bg-card text-text-secondary'
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => setMatchForm(prev => ({ ...prev, venue: 'Away' }))}
                  className={`flex-1 py-2 rounded text-sm font-medium transition-colors ${
                    matchForm.venue === 'Away' ? 'bg-accent text-bg' : 'bg-card text-text-secondary'
                  }`}
                >
                  Away
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setShowMatchModal(false)}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors bg-card text-text-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveMatch}
              disabled={saving}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors disabled:opacity-50 bg-accent text-bg"
            >
              {saving ? 'Saving...' : editingMatch ? 'Save Changes' : 'Add Match'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-6 bg-bg">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-text">Schedule</h1>

          {/* Add Match Button (Admin only) */}
          {isAdmin && (
            <button
              onClick={handleAddMatch}
              className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors bg-accent text-bg"
            >
              <Plus className="w-4 h-4" />
              Add Match
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-1 border-b border-border">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                viewMode === 'list'
                  ? 'border-accent text-text'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                viewMode === 'calendar'
                  ? 'border-accent text-text'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              Calendar
            </button>
          </div>

          {/* Team Dropdown - Only show in List view */}
          {viewMode === 'list' && (
            <Dropdown
              options={teams.filter(t => t.isOwnTeam).map(team => ({
                value: team.name,
                label: team.name,
                logo: team.logoUrl
              }))}
              value={selectedTeam}
              onChange={(val) => setSelectedTeam(val)}
              placeholder="Select Team"
            />
          )}
        </div>

        {/* Content */}
        {viewMode === 'calendar' ? renderCalendarView() : renderListView()}

        {/* Modal */}
        {renderMatchModal()}
      </div>
    </div>
  )
}

export default SchedulePage
