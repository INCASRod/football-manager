import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2, Check, X, Calendar, Clock, MapPin, Edit2, Users, ChevronDown, ChevronUp } from 'lucide-react'
import { theme } from '../theme'
import { getSessionId, isOwnPlayer } from '../lib/session'
import { Avatar } from './AvatarUpload'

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

  // Upcoming matches (from today)
  const upcomingMatches = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return sortedMatches.filter(m => m.date >= today)
  }, [sortedMatches])

  // Past matches
  const pastMatches = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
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
    const dateStr = date.toISOString().split('T')[0]
    return filteredMatches.filter(match => match.date === dateStr)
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

  // Get team players for a match
  const getTeamPlayers = (match) => {
    if (!selectedTeam || selectedTeam === 'all') {
      return players
    }
    return players.filter(p => p.team === selectedTeam || p.preferredTeam === selectedTeam || p.flex)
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
        <div className={`${sizeClasses} rounded flex items-center justify-center overflow-hidden p-0.5`} style={{ backgroundColor: theme.colors.cardBg }}>
          <img
            src={logoUrl}
            alt={team}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )
    }

    return (
      <div
        className={`${sizeClasses} rounded flex items-center justify-center`}
        style={{ backgroundColor: theme.colors.cardBg }}
      >
        <span style={{ color: theme.colors.textMuted }} className="text-xs font-bold">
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
      <div
        key={match.id}
        className="rounded overflow-hidden"
        style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}
      >
        {/* Match Header */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold" style={{ color: theme.colors.textPrimary }}>
                {match.title || 'Match'}
              </h3>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-1.5" style={{ color: theme.colors.textSecondary }}>
                  <Calendar className="w-3.5 h-3.5" />
                  <span className="text-sm">{formatDate(match.date)}</span>
                </div>
                {match.time && (
                  <div className="flex items-center gap-1.5" style={{ color: theme.colors.textSecondary }}>
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-sm">{formatTime(match.time)}</span>
                  </div>
                )}
                {match.venue && (
                  <div className="flex items-center gap-1.5" style={{ color: theme.colors.textSecondary }}>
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
                  className="p-2 rounded transition-colors hover:bg-white/10"
                  style={{ color: theme.colors.textSecondary }}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteMatch(match.id)}
                  className="p-2 rounded transition-colors hover:bg-red-500/20"
                  style={{ color: theme.colors.unavailable }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Teams Display */}
          <div className="flex items-center justify-between gap-4 py-3 px-4 rounded" style={{ backgroundColor: theme.colors.background }}>
            <div className="flex items-center gap-3 flex-1">
              <TeamLogo team={match.homeTeam} size="lg" />
              <span className="font-medium" style={{ color: theme.colors.textPrimary }}>
                {match.homeTeam || 'TBD'}
              </span>
            </div>
            <div className="px-4 py-1 rounded" style={{ backgroundColor: theme.colors.cardBg }}>
              <span className="text-sm font-medium" style={{ color: theme.colors.textMuted }}>VS</span>
            </div>
            <div className="flex items-center gap-3 flex-1 justify-end">
              <span className="font-medium" style={{ color: theme.colors.textPrimary }}>
                {match.awayTeam || 'TBD'}
              </span>
              <TeamLogo team={match.awayTeam} size="lg" />
            </div>
          </div>

          {/* Availability Stats */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.available }} />
                <span className="text-sm" style={{ color: theme.colors.textSecondary }}>
                  {stats.available} available
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.unavailable }} />
                <span className="text-sm" style={{ color: theme.colors.textSecondary }}>
                  {stats.unavailable} unavailable
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.textMuted }} />
                <span className="text-sm" style={{ color: theme.colors.textSecondary }}>
                  {stats.pending} pending
                </span>
              </div>
            </div>
            <button
              onClick={() => setExpandedMatch(isExpanded ? null : match.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded transition-colors hover:bg-white/10"
              style={{ color: theme.colors.yellow }}
            >
              <Users className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isExpanded ? 'Hide' : 'View'} Availability
              </span>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expanded Availability Section */}
        {isExpanded && (
          <div className="border-t px-4 py-4" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.background }}>
            {/* User's own availability (if they have a player) */}
            {currentUserPlayer && !isPast && (
              <div className="mb-4 p-3 rounded" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.yellow}40` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar url={currentUserPlayer.avatarUrl} name={currentUserPlayer.name} size="sm" />
                    <span className="font-medium" style={{ color: theme.colors.textPrimary }}>
                      {currentUserPlayer.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSetAvailability(match.id, currentUserPlayer.id, 'available')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded font-medium text-sm transition-all ${
                        myAvailability === 'available' ? '' : 'opacity-60 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: myAvailability === 'available' ? theme.colors.available : theme.colors.cardBg,
                        color: myAvailability === 'available' ? 'white' : theme.colors.textSecondary
                      }}
                    >
                      <Check className="w-4 h-4" />
                      Available
                    </button>
                    <button
                      onClick={() => handleSetAvailability(match.id, currentUserPlayer.id, 'unavailable')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded font-medium text-sm transition-all ${
                        myAvailability === 'unavailable' ? '' : 'opacity-60 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: myAvailability === 'unavailable' ? theme.colors.unavailable : theme.colors.cardBg,
                        color: myAvailability === 'unavailable' ? 'white' : theme.colors.textSecondary
                      }}
                    >
                      <X className="w-4 h-4" />
                      Unavailable
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* All players grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {teamPlayers.filter(p => p.id !== currentUserPlayer?.id).map(player => {
                const availability = match.availability?.[player.id]
                const canEdit = isAdmin

                return (
                  <div
                    key={player.id}
                    className="p-3 rounded"
                    style={{ backgroundColor: theme.colors.cardBg }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar url={player.avatarUrl} name={player.name} size="xs" />
                      <span className="text-sm truncate" style={{ color: theme.colors.textPrimary }}>
                        {player.name.split(' ')[0]}
                      </span>
                    </div>
                    {canEdit ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleSetAvailability(match.id, player.id, 'available')}
                          className="flex-1 py-1.5 rounded flex items-center justify-center transition-colors"
                          style={{
                            backgroundColor: availability === 'available' ? theme.colors.available : 'rgba(255,255,255,0.1)',
                            color: availability === 'available' ? 'white' : theme.colors.textMuted
                          }}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSetAvailability(match.id, player.id, 'unavailable')}
                          className="flex-1 py-1.5 rounded flex items-center justify-center transition-colors"
                          style={{
                            backgroundColor: availability === 'unavailable' ? theme.colors.unavailable : 'rgba(255,255,255,0.1)',
                            color: availability === 'unavailable' ? 'white' : theme.colors.textMuted
                          }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div
                        className="py-1.5 rounded text-center text-xs font-medium"
                        style={{
                          backgroundColor: availability === 'available'
                            ? `${theme.colors.available}20`
                            : availability === 'unavailable'
                              ? `${theme.colors.unavailable}20`
                              : 'rgba(255,255,255,0.05)',
                          color: availability === 'available'
                            ? theme.colors.available
                            : availability === 'unavailable'
                              ? theme.colors.unavailable
                              : theme.colors.textMuted
                        }}
                      >
                        {availability === 'available' ? 'Available' : availability === 'unavailable' ? 'Unavailable' : 'Pending'}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {teamPlayers.length === 0 && (
              <p className="text-center py-4" style={{ color: theme.colors.textMuted }}>
                No players found for this team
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
        <div key={`empty-${i}`} className="h-24 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }} />
      )
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dayMatches = getMatchesForDate(date)
      const isToday = new Date().toDateString() === date.toDateString()

      days.push(
        <div
          key={day}
          className={`h-24 p-2 rounded overflow-hidden ${isToday ? 'ring-2' : ''}`}
          style={{
            backgroundColor: theme.colors.cardBg,
            border: `1px solid ${theme.colors.border}`,
            ringColor: isToday ? theme.colors.available : 'transparent'
          }}
        >
          <div className={`text-sm font-medium mb-1`} style={{ color: isToday ? theme.colors.available : theme.colors.textSecondary }}>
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
                className="text-xs px-1.5 py-1 rounded truncate cursor-pointer transition-colors"
                style={{
                  backgroundColor: `${theme.colors.yellow}30`,
                  color: theme.colors.yellow
                }}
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
      <div className="rounded p-4" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 rounded transition-colors hover:bg-white/10"
          >
            <ChevronLeft className="w-5 h-5" style={{ color: theme.colors.textPrimary }} />
          </button>
          <h3 className="text-xl font-semibold" style={{ color: theme.colors.textPrimary }}>
            {formatMonthYear(currentMonth)}
          </h3>
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 rounded transition-colors hover:bg-white/10"
          >
            <ChevronRight className="w-5 h-5" style={{ color: theme.colors.textPrimary }} />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-medium py-2" style={{ color: theme.colors.textMuted }}>
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {days}
        </div>
      </div>
    )
  }

  // Render list view
  const renderListView = () => {
    if (sortedMatches.length === 0) {
      return (
        <div className="rounded p-8 text-center" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
          <Calendar className="w-12 h-12 mx-auto mb-4" style={{ color: theme.colors.textMuted }} />
          <p style={{ color: theme.colors.textSecondary }}>No matches scheduled</p>
          {isAdmin && (
            <p className="text-sm mt-2" style={{ color: theme.colors.textMuted }}>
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
            <h2 className="text-lg font-semibold mb-4" style={{ color: theme.colors.textPrimary }}>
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
            <h2 className="text-lg font-semibold mb-4" style={{ color: theme.colors.textMuted }}>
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
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
        onClick={() => setShowMatchModal(false)}
      >
        <div
          className="w-full max-w-md rounded p-6"
          style={{ backgroundColor: theme.colors.sidebar }}
          onClick={e => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold mb-6" style={{ color: theme.colors.yellow }}>
            {editingMatch ? 'Edit Match' : 'Add New Match'}
          </h2>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Match Title
              </label>
              <input
                type="text"
                value={matchForm.title}
                onChange={e => setMatchForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Round 1 - Season Opener"
                className="w-full px-3 py-2 rounded text-sm"
                style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
              />
            </div>

            {/* Teams Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                  Home Team
                </label>
                <select
                  value={matchForm.homeTeam}
                  onChange={e => setMatchForm(prev => ({ ...prev, homeTeam: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm"
                  style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
                >
                  <option value="">Select Team</option>
                  {teams.map(team => (
                    <option key={team.id} value={team.name}>{team.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                  Away Team
                </label>
                <select
                  value={matchForm.awayTeam}
                  onChange={e => setMatchForm(prev => ({ ...prev, awayTeam: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm"
                  style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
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
                <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                  Date
                </label>
                <input
                  type="date"
                  value={matchForm.date}
                  onChange={e => setMatchForm(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm"
                  style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                  Time
                </label>
                <input
                  type="time"
                  value={matchForm.time}
                  onChange={e => setMatchForm(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full px-3 py-2 rounded text-sm"
                  style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
                />
              </div>
            </div>

            {/* Venue */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Venue
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setMatchForm(prev => ({ ...prev, venue: 'Home' }))}
                  className="flex-1 py-2 rounded text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: matchForm.venue === 'Home' ? theme.colors.yellow : theme.colors.cardBg,
                    color: matchForm.venue === 'Home' ? theme.colors.background : theme.colors.textSecondary
                  }}
                >
                  Home
                </button>
                <button
                  onClick={() => setMatchForm(prev => ({ ...prev, venue: 'Away' }))}
                  className="flex-1 py-2 rounded text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: matchForm.venue === 'Away' ? theme.colors.yellow : theme.colors.cardBg,
                    color: matchForm.venue === 'Away' ? theme.colors.background : theme.colors.textSecondary
                  }}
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
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors"
              style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textSecondary }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveMatch}
              disabled={saving}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors disabled:opacity-50"
              style={{ backgroundColor: theme.colors.yellow, color: theme.colors.background }}
            >
              {saving ? 'Saving...' : editingMatch ? 'Save Changes' : 'Add Match'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: theme.colors.background }}>
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <h1 className="text-2xl font-bold" style={{ color: theme.colors.textPrimary }}>
              Schedule
            </h1>
            <select
              value={selectedTeam || 'all'}
              onChange={(e) => setSelectedTeam(e.target.value === 'all' ? null : e.target.value)}
              className="px-3 py-2 rounded text-sm"
              style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
            >
              <option value="all">All Teams</option>
              {teams.map(team => (
                <option key={team.id} value={team.name}>{team.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex rounded p-1" style={{ backgroundColor: theme.colors.cardBg }}>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded text-sm font-medium transition-colors`}
                style={{
                  backgroundColor: viewMode === 'list' ? theme.colors.background : 'transparent',
                  color: viewMode === 'list' ? theme.colors.textPrimary : theme.colors.textMuted
                }}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 rounded text-sm font-medium transition-colors`}
                style={{
                  backgroundColor: viewMode === 'calendar' ? theme.colors.background : 'transparent',
                  color: viewMode === 'calendar' ? theme.colors.textPrimary : theme.colors.textMuted
                }}
              >
                Calendar
              </button>
            </div>

            {/* Add Match Button (Admin only) */}
            {isAdmin && (
              <button
                onClick={handleAddMatch}
                className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
                style={{ backgroundColor: theme.colors.yellow, color: theme.colors.background }}
              >
                <Plus className="w-4 h-4" />
                Add Match
              </button>
            )}
          </div>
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
