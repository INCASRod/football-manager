import { useState, useEffect } from 'react'
import { theme } from '../theme'
import { useAdmin } from '../context/AdminContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { usePlayers } from '../hooks/usePlayers'
import { useTeams } from '../hooks/useTeams'
import { useMatches } from '../hooks/useMatches'
import { useFormations } from '../hooks/useFormations'
import Sidebar from './Sidebar'
import RosterPage from './RosterPage'
import SchedulePage from './SchedulePage'
import Formation3D from './Formation3D'
import AdminLoginModal from './AdminLoginModal'
import AdminPage from './AdminPage'

const DonvaleFootballManager = () => {
  const { isAdmin, logout } = useAdmin()
  const [activePage, setActivePage] = useState('roster')
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  // Use Supabase hooks for data
  const {
    players,
    loading: playersLoading,
    addPlayer,
    updatePlayer,
    deletePlayer
  } = usePlayers()

  const {
    teams,
    loading: teamsLoading,
    createTeam,
    updateTeam,
    deleteTeam,
    uploadTeamLogo,
    getOwnTeams
  } = useTeams()

  const {
    matches,
    loading: matchesLoading,
    addMatch,
    updateMatch,
    deleteMatch,
    setAvailability
  } = useMatches()

  const {
    formations,
    loading: formationsLoading,
    setFormations
  } = useFormations()

  const isLoading = playersLoading || teamsLoading || matchesLoading || formationsLoading

  // Get own teams for team selector
  const ownTeams = getOwnTeams()

  // Set default selected team to first own team
  useEffect(() => {
    if (!selectedTeam && ownTeams.length > 0) {
      setSelectedTeam(ownTeams[0].name)
    }
  }, [ownTeams, selectedTeam])

  // Handle admin toggle - shows login modal if not admin, logs out if admin
  const handleAdminToggle = () => {
    if (isAdmin) {
      logout()
    } else {
      setShowLoginModal(true)
    }
  }

  // Player handlers for RosterPage
  const handleAddPlayer = async (playerData, avatarFile) => {
    await addPlayer(playerData, avatarFile)
  }

  const handleUpdatePlayer = async (playerId, updates, avatarFile) => {
    await updatePlayer(playerId, updates, avatarFile)
  }

  const handleDeletePlayer = async (playerId) => {
    await deletePlayer(playerId)
  }

  // Render the active page content
  const renderPageContent = () => {
    if (isLoading) {
      return (
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ backgroundColor: theme.colors.background }}
        >
          <div className="text-center">
            <div
              className="w-12 h-12 border-4 rounded-full animate-spin mx-auto mb-4"
              style={{
                borderColor: theme.colors.cardBg,
                borderTopColor: theme.colors.yellow
              }}
            />
            <p style={{ color: theme.colors.textSecondary }}>Loading...</p>
          </div>
        </div>
      )
    }

    switch (activePage) {
      case 'roster':
        return (
          <RosterPage
            players={players}
            matches={matches}
            formations={formations}
            teams={teams}
            ownTeams={ownTeams}
            selectedTeam={selectedTeam}
            setSelectedTeam={setSelectedTeam}
            isAdmin={isAdmin}
            onAddPlayer={handleAddPlayer}
            onUpdatePlayer={handleUpdatePlayer}
            onDeletePlayer={handleDeletePlayer}
          />
        )
      case 'schedule':
        return (
          <SchedulePage
            matches={matches}
            setMatches={(updater) => {
              // Legacy support for direct state updates
              if (typeof updater === 'function') {
                console.warn('Direct setMatches updates not supported with Supabase')
              }
            }}
            addMatch={(matchData) => addMatch(matchData, teams)}
            updateMatch={(matchId, updates) => updateMatch(matchId, updates, teams)}
            deleteMatch={deleteMatch}
            setAvailability={setAvailability}
            players={players}
            teams={teams}
            selectedTeam={selectedTeam}
            setSelectedTeam={setSelectedTeam}
            isAdmin={isAdmin}
            uploadTeamLogo={uploadTeamLogo}
          />
        )
      case 'formations':
        return (
          <div
            className="min-h-screen p-6"
            style={{ backgroundColor: theme.colors.background }}
          >
            <div className="max-w-[1800px] mx-auto">
              {/* Team Selector - Dynamic based on own teams */}
              {ownTeams.length > 0 && (
                <div className="flex gap-3 mb-6">
                  {ownTeams.map((team, index) => {
                    const colors = [theme.colors.blue, theme.colors.defence, theme.colors.purple, theme.colors.teal]
                    const color = colors[index % colors.length]
                    return (
                      <button
                        key={team.id}
                        onClick={() => setSelectedTeam(team.name)}
                        className="flex-1 py-3 rounded font-semibold transition-all flex items-center justify-center gap-2"
                        style={{
                          backgroundColor: selectedTeam === team.name ? color : theme.colors.cardBg,
                          color: theme.colors.white,
                          boxShadow: selectedTeam === team.name ? `0 4px 15px ${color}50` : 'none'
                        }}
                      >
                        {team.logoUrl && (
                          <div className="w-6 h-6 flex items-center justify-center">
                            <img src={team.logoUrl} alt="" className="max-w-full max-h-full object-contain" />
                          </div>
                        )}
                        {team.name}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Formation Component */}
              {selectedTeam ? (
                <Formation3D
                  players={players}
                  team={selectedTeam}
                  formations={formations}
                  setFormations={setFormations}
                  isAdmin={isAdmin}
                  onConfirm={() => {
                    // Formation is already being saved via setFormations
                    // Show confirmation feedback
                    alert(`Formation for ${selectedTeam} saved!`)
                  }}
                />
              ) : (
                <div className="rounded p-8 text-center" style={{ backgroundColor: theme.colors.cardBg }}>
                  <p style={{ color: theme.colors.textSecondary }}>
                    No teams configured. Add teams in the Admin Panel first.
                  </p>
                </div>
              )}
            </div>
          </div>
        )
      case 'admin':
        return (
          <AdminPage
            teams={teams}
            createTeam={createTeam}
            updateTeam={updateTeam}
            deleteTeam={deleteTeam}
            uploadTeamLogo={uploadTeamLogo}
          />
        )
      default:
        return null
    }
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: theme.colors.background }}
    >
      {/* Supabase connection status */}
      {!isSupabaseConfigured() && (
        <div
          className="fixed top-0 left-0 right-0 z-50 text-center py-1 text-xs"
          style={{
            backgroundColor: theme.colors.yellow,
            color: theme.colors.background
          }}
        >
          Offline mode - data saved locally. Configure Supabase for cloud sync.
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isAdmin={isAdmin}
        setIsAdmin={handleAdminToggle}
      />

      {/* Main Content - offset by sidebar width on desktop */}
      <main className={`md:ml-64 pb-20 md:pb-0 ${!isSupabaseConfigured() ? 'pt-6' : ''}`}>
        {renderPageContent()}
      </main>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </div>
  )
}

export default DonvaleFootballManager
