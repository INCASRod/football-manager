import { useState, useRef } from 'react'
import { Plus, Trash2, Edit2, Upload, X, Home, MapPin, Users, Check, Shield, Building2, Save } from 'lucide-react'

const DIVISIONS = [
  'Premier League',
  'Division 1',
  'Division 2',
  'Division 3',
  'Division 4',
  'Under 21s',
  'Under 18s',
  'Under 16s',
  'Under 14s',
  'Womens Premier',
  'Womens Division 1',
  'Womens Division 2'
]

const AdminPage = ({
  teams = [],
  createTeam,
  updateTeam,
  deleteTeam,
  uploadTeamLogo,
  club = { name: 'Donvale FC' },
  updateClub
}) => {
  const [showTeamModal, setShowTeamModal] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [saving, setSaving] = useState(false)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const fileInputRef = useRef(null)

  // Club name editing state
  const [clubNameInput, setClubNameInput] = useState(club.name || '')
  const [clubSaving, setClubSaving] = useState(false)

  // Form state
  const [teamForm, setTeamForm] = useState({
    name: '',
    homeAddress: '',
    division: 'Division 1',
    isOwnTeam: false
  })

  // Get own teams and opponent teams
  const ownTeams = teams.filter(t => t.isOwnTeam)
  const opponentTeams = teams.filter(t => !t.isOwnTeam)

  // Save club name
  const handleSaveClubName = async () => {
    if (!clubNameInput.trim() || !updateClub) return

    setClubSaving(true)
    try {
      await updateClub({ name: clubNameInput.trim() })
    } catch (err) {
      console.error('Error saving club name:', err)
    } finally {
      setClubSaving(false)
    }
  }

  // Check if club name has changed
  const clubNameChanged = clubNameInput.trim() !== (club.name || '')

  // Open modal for new team
  const handleAddTeam = () => {
    setTeamForm({
      name: '',
      homeAddress: '',
      division: 'Division 1',
      isOwnTeam: false
    })
    setEditingTeam(null)
    setLogoFile(null)
    setLogoPreview(null)
    setShowTeamModal(true)
  }

  // Open modal for editing
  const handleEditTeam = (team) => {
    setTeamForm({
      name: team.name,
      homeAddress: team.homeAddress || '',
      division: team.division || 'Division 1',
      isOwnTeam: team.isOwnTeam || false
    })
    setEditingTeam(team)
    setLogoFile(null)
    setLogoPreview(team.logoUrl || null)
    setShowTeamModal(true)
  }

  // Handle logo file selection
  const handleLogoSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image (JPG, PNG, GIF, WebP, or SVG)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB')
      return
    }

    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  // Remove logo preview
  const handleRemoveLogo = () => {
    setLogoFile(null)
    setLogoPreview(editingTeam?.logoUrl || null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Save team
  const handleSaveTeam = async () => {
    if (!teamForm.name.trim()) {
      alert('Please enter a team name')
      return
    }

    setSaving(true)
    try {
      if (editingTeam) {
        await updateTeam(editingTeam.id, teamForm, logoFile)
      } else {
        await createTeam(teamForm, logoFile)
      }
      setShowTeamModal(false)
      setEditingTeam(null)
      setLogoFile(null)
      setLogoPreview(null)
    } catch (err) {
      console.error('Error saving team:', err)
      alert('Failed to save team. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Delete team
  const handleDeleteTeam = async (team) => {
    if (!confirm(`Are you sure you want to delete "${team.name}"? This cannot be undone.`)) {
      return
    }

    try {
      await deleteTeam(team.id)
    } catch (err) {
      console.error('Error deleting team:', err)
      alert('Failed to delete team. It may have associated players or matches.')
    }
  }

  // Toggle own team status
  const handleToggleOwnTeam = async (team) => {
    try {
      await updateTeam(team.id, { isOwnTeam: !team.isOwnTeam })
    } catch (err) {
      console.error('Error updating team:', err)
    }
  }

  // Team card component
  const TeamCard = ({ team, showOwnToggle = true }) => (
    <div className={`rounded p-4 relative bg-card border ${team.isOwnTeam ? 'border-accent' : 'border-border'}`}>
      {team.isOwnTeam && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center bg-accent">
          <Home className="w-3.5 h-3.5 text-bg" />
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Logo */}
        <div className="w-16 h-16 rounded flex-shrink-0 flex items-center justify-center overflow-hidden p-1 bg-bg">
          {team.logoUrl ? (
            <img src={team.logoUrl} alt={team.name} className="max-w-full max-h-full object-contain" />
          ) : (
            <span className="text-2xl font-bold text-text-muted">
              {team.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate text-text">{team.name}</h3>
          <div className="flex items-center gap-1 mt-1">
            <Shield className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-sm text-text-secondary">{team.division || 'Division 1'}</span>
          </div>
          {team.homeAddress && (
            <div className="flex items-start gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-text-muted" />
              <span className="text-sm truncate text-text-secondary">{team.homeAddress}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {showOwnToggle && (
            <button
              onClick={() => handleToggleOwnTeam(team)}
              className={`p-2 rounded transition-colors ${team.isOwnTeam ? 'bg-accent/20 text-accent' : 'text-text-muted'}`}
              title={team.isOwnTeam ? 'Remove as own team' : 'Set as own team'}
            >
              <Home className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleEditTeam(team)}
            className="p-2 rounded transition-colors hover:bg-white/10 text-text-secondary"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteTeam(team)}
            className="p-2 rounded transition-colors hover:bg-red-500/20 text-unavailable"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )

  // Team modal
  const renderTeamModal = () => {
    if (!showTeamModal) return null

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        onClick={() => setShowTeamModal(false)}
      >
        <div
          className="w-full max-w-lg rounded p-6 max-h-[90vh] overflow-y-auto bg-sidebar"
          onClick={e => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold mb-6 text-accent">
            {editingTeam ? 'Edit Team' : 'Add New Team'}
          </h2>

          <div className="space-y-4">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium mb-2 text-text-secondary">
                Team Logo
              </label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded flex items-center justify-center overflow-hidden relative p-1 bg-card border-2 border-dashed border-border">
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Preview" className="max-w-full max-h-full object-contain" />
                      <button
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center bg-unavailable"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </>
                  ) : (
                    <Upload className="w-8 h-8 text-text-muted" />
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                    onChange={handleLogoSelect}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="cursor-pointer px-4 py-2 rounded text-sm font-medium transition-colors inline-block bg-card text-text"
                  >
                    Choose Image
                  </label>
                  <p className="text-xs mt-1 text-text-muted">
                    JPG, PNG, GIF, WebP, SVG. Max 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Team Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Team Name *
              </label>
              <input
                type="text"
                value={teamForm.name}
                onChange={e => setTeamForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Melbourne City FC"
                className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
              />
            </div>

            {/* Division */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Division
              </label>
              <select
                value={teamForm.division}
                onChange={e => setTeamForm(prev => ({ ...prev, division: e.target.value }))}
                className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
              >
                {DIVISIONS.map(div => (
                  <option key={div} value={div}>{div}</option>
                ))}
              </select>
            </div>

            {/* Home Address */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Home Ground Address
              </label>
              <input
                type="text"
                value={teamForm.homeAddress}
                onChange={e => setTeamForm(prev => ({ ...prev, homeAddress: e.target.value }))}
                placeholder="e.g., 123 Sports Ground Rd, Melbourne VIC 3000"
                className="w-full px-3 py-2 rounded text-sm bg-card text-text border border-border"
              />
            </div>

            {/* Own Team Toggle */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Team Type
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTeamForm(prev => ({ ...prev, isOwnTeam: true }))}
                  className={`flex-1 py-2.5 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    teamForm.isOwnTeam ? 'bg-accent text-bg' : 'bg-card text-text-secondary'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  Our Team
                </button>
                <button
                  onClick={() => setTeamForm(prev => ({ ...prev, isOwnTeam: false }))}
                  className={`flex-1 py-2.5 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    !teamForm.isOwnTeam ? 'bg-accent text-bg' : 'bg-card text-text-secondary'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Opponent
                </button>
              </div>
              <p className="text-xs mt-1.5 text-text-muted">
                Mark as &quot;Our Team&quot; for teams you manage (shown in roster and formations)
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setShowTeamModal(false)}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors bg-card text-text-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTeam}
              disabled={saving || !teamForm.name.trim()}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors disabled:opacity-50 bg-accent text-bg"
            >
              {saving ? 'Saving...' : editingTeam ? 'Save Changes' : 'Add Team'}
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text">Admin Panel</h1>
            <p className="text-sm mt-1 text-text-secondary">
              Manage club, teams, and settings
            </p>
          </div>
          <button
            onClick={handleAddTeam}
            className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors bg-accent text-bg"
          >
            <Plus className="w-4 h-4" />
            Add Team
          </button>
        </div>

        {/* Club Settings Section */}
        <div className="mb-8 rounded p-5 bg-sidebar border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-green" />
            <h2 className="text-lg font-semibold text-text">Club Settings</h2>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1.5 text-text-secondary">
                Club Name
              </label>
              <input
                type="text"
                value={clubNameInput}
                onChange={e => setClubNameInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && clubNameChanged && handleSaveClubName()}
                placeholder="Enter your club name"
                className={`w-full px-3 py-2.5 rounded text-sm bg-card text-text border ${
                  clubNameChanged ? 'border-accent' : 'border-border'
                }`}
              />
              <p className="text-xs mt-1.5 text-text-muted">
                This name appears in the sidebar and throughout the app
              </p>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleSaveClubName}
                disabled={!clubNameChanged || clubSaving}
                className={`flex items-center gap-2 px-4 py-2.5 rounded font-medium text-sm transition-colors disabled:opacity-50 ${
                  clubNameChanged ? 'bg-green text-bg' : 'bg-card text-text-muted'
                }`}
              >
                <Save className="w-4 h-4" />
                {clubSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>

        {/* Own Teams Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Home className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-semibold text-text">
              Your Teams ({ownTeams.length})
            </h2>
          </div>
          {ownTeams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ownTeams.map(team => (
                <TeamCard key={team.id} team={team} />
              ))}
            </div>
          ) : (
            <div className="rounded p-6 text-center bg-card border border-border">
              <Home className="w-10 h-10 mx-auto mb-3 text-text-muted" />
              <p className="text-text-secondary">No teams marked as your own</p>
              <p className="text-sm mt-1 text-text-muted">
                Add a team and mark it as &quot;Our Team&quot; to manage rosters and formations
              </p>
            </div>
          )}
        </div>

        {/* Opponent Teams Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-text-secondary" />
            <h2 className="text-lg font-semibold text-text">
              Opponent Teams ({opponentTeams.length})
            </h2>
          </div>
          {opponentTeams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {opponentTeams.map(team => (
                <TeamCard key={team.id} team={team} />
              ))}
            </div>
          ) : (
            <div className="rounded p-6 text-center bg-card border border-border">
              <Users className="w-10 h-10 mx-auto mb-3 text-text-muted" />
              <p className="text-text-secondary">No opponent teams added</p>
              <p className="text-sm mt-1 text-text-muted">
                Add opponent teams for scheduling matches
              </p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded p-4 bg-card border border-border">
            <div className="text-2xl font-bold text-accent">{teams.length}</div>
            <div className="text-sm text-text-secondary">Total Teams</div>
          </div>
          <div className="rounded p-4 bg-card border border-border">
            <div className="text-2xl font-bold text-available">{ownTeams.length}</div>
            <div className="text-sm text-text-secondary">Your Teams</div>
          </div>
          <div className="rounded p-4 bg-card border border-border">
            <div className="text-2xl font-bold text-blue">{opponentTeams.length}</div>
            <div className="text-sm text-text-secondary">Opponents</div>
          </div>
          <div className="rounded p-4 bg-card border border-border">
            <div className="text-2xl font-bold text-purple">
              {[...new Set(teams.map(t => t.division))].length}
            </div>
            <div className="text-sm text-text-secondary">Divisions</div>
          </div>
        </div>

        {/* Modal */}
        {renderTeamModal()}
      </div>
    </div>
  )
}

export default AdminPage
