import { useState, useRef } from 'react'
import { Plus, Trash2, Edit2, Upload, X, Home, MapPin, Users, Check, Shield } from 'lucide-react'
import { theme } from '../theme'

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
  uploadTeamLogo
}) => {
  const [showTeamModal, setShowTeamModal] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [saving, setSaving] = useState(false)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const fileInputRef = useRef(null)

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
    <div
      className="rounded p-4 relative"
      style={{
        backgroundColor: theme.colors.cardBg,
        border: `1px solid ${team.isOwnTeam ? theme.colors.yellow : theme.colors.border}`
      }}
    >
      {team.isOwnTeam && (
        <div
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ backgroundColor: theme.colors.yellow }}
        >
          <Home className="w-3.5 h-3.5" style={{ color: theme.colors.background }} />
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Logo */}
        <div
          className="w-16 h-16 rounded flex-shrink-0 flex items-center justify-center overflow-hidden p-1"
          style={{ backgroundColor: theme.colors.background }}
        >
          {team.logoUrl ? (
            <img src={team.logoUrl} alt={team.name} className="max-w-full max-h-full object-contain" />
          ) : (
            <span className="text-2xl font-bold" style={{ color: theme.colors.textMuted }}>
              {team.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate" style={{ color: theme.colors.textPrimary }}>
            {team.name}
          </h3>
          <div className="flex items-center gap-1 mt-1">
            <Shield className="w-3.5 h-3.5" style={{ color: theme.colors.textMuted }} />
            <span className="text-sm" style={{ color: theme.colors.textSecondary }}>
              {team.division || 'Division 1'}
            </span>
          </div>
          {team.homeAddress && (
            <div className="flex items-start gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: theme.colors.textMuted }} />
              <span className="text-sm truncate" style={{ color: theme.colors.textSecondary }}>
                {team.homeAddress}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {showOwnToggle && (
            <button
              onClick={() => handleToggleOwnTeam(team)}
              className="p-2 rounded transition-colors"
              style={{
                backgroundColor: team.isOwnTeam ? `${theme.colors.yellow}20` : 'transparent',
                color: team.isOwnTeam ? theme.colors.yellow : theme.colors.textMuted
              }}
              title={team.isOwnTeam ? 'Remove as own team' : 'Set as own team'}
            >
              <Home className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleEditTeam(team)}
            className="p-2 rounded transition-colors hover:bg-white/10"
            style={{ color: theme.colors.textSecondary }}
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteTeam(team)}
            className="p-2 rounded transition-colors hover:bg-red-500/20"
            style={{ color: theme.colors.unavailable }}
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
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
        onClick={() => setShowTeamModal(false)}
      >
        <div
          className="w-full max-w-lg rounded p-6 max-h-[90vh] overflow-y-auto"
          style={{ backgroundColor: theme.colors.sidebar }}
          onClick={e => e.stopPropagation()}
        >
          <h2 className="text-xl font-bold mb-6" style={{ color: theme.colors.yellow }}>
            {editingTeam ? 'Edit Team' : 'Add New Team'}
          </h2>

          <div className="space-y-4">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: theme.colors.textSecondary }}>
                Team Logo
              </label>
              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 rounded flex items-center justify-center overflow-hidden relative p-1"
                  style={{ backgroundColor: theme.colors.cardBg, border: `2px dashed ${theme.colors.border}` }}
                >
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Preview" className="max-w-full max-h-full object-contain" />
                      <button
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: theme.colors.unavailable }}
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </>
                  ) : (
                    <Upload className="w-8 h-8" style={{ color: theme.colors.textMuted }} />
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
                    className="cursor-pointer px-4 py-2 rounded text-sm font-medium transition-colors inline-block"
                    style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary }}
                  >
                    Choose Image
                  </label>
                  <p className="text-xs mt-1" style={{ color: theme.colors.textMuted }}>
                    JPG, PNG, GIF, WebP, SVG. Max 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Team Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Team Name *
              </label>
              <input
                type="text"
                value={teamForm.name}
                onChange={e => setTeamForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Melbourne City FC"
                className="w-full px-3 py-2 rounded text-sm"
                style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
              />
            </div>

            {/* Division */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Division
              </label>
              <select
                value={teamForm.division}
                onChange={e => setTeamForm(prev => ({ ...prev, division: e.target.value }))}
                className="w-full px-3 py-2 rounded text-sm"
                style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
              >
                {DIVISIONS.map(div => (
                  <option key={div} value={div}>{div}</option>
                ))}
              </select>
            </div>

            {/* Home Address */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Home Ground Address
              </label>
              <input
                type="text"
                value={teamForm.homeAddress}
                onChange={e => setTeamForm(prev => ({ ...prev, homeAddress: e.target.value }))}
                placeholder="e.g., 123 Sports Ground Rd, Melbourne VIC 3000"
                className="w-full px-3 py-2 rounded text-sm"
                style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textPrimary, border: `1px solid ${theme.colors.border}` }}
              />
            </div>

            {/* Own Team Toggle */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: theme.colors.textSecondary }}>
                Team Type
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTeamForm(prev => ({ ...prev, isOwnTeam: true }))}
                  className="flex-1 py-2.5 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: teamForm.isOwnTeam ? theme.colors.yellow : theme.colors.cardBg,
                    color: teamForm.isOwnTeam ? theme.colors.background : theme.colors.textSecondary
                  }}
                >
                  <Home className="w-4 h-4" />
                  Our Team
                </button>
                <button
                  onClick={() => setTeamForm(prev => ({ ...prev, isOwnTeam: false }))}
                  className="flex-1 py-2.5 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: !teamForm.isOwnTeam ? theme.colors.yellow : theme.colors.cardBg,
                    color: !teamForm.isOwnTeam ? theme.colors.background : theme.colors.textSecondary
                  }}
                >
                  <Users className="w-4 h-4" />
                  Opponent
                </button>
              </div>
              <p className="text-xs mt-1.5" style={{ color: theme.colors.textMuted }}>
                Mark as &quot;Our Team&quot; for teams you manage (shown in roster and formations)
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setShowTeamModal(false)}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors"
              style={{ backgroundColor: theme.colors.cardBg, color: theme.colors.textSecondary }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTeam}
              disabled={saving || !teamForm.name.trim()}
              className="flex-1 py-2.5 rounded font-medium text-sm transition-colors disabled:opacity-50"
              style={{ backgroundColor: theme.colors.yellow, color: theme.colors.background }}
            >
              {saving ? 'Saving...' : editingTeam ? 'Save Changes' : 'Add Team'}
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: theme.colors.textPrimary }}>
              Admin Panel
            </h1>
            <p className="text-sm mt-1" style={{ color: theme.colors.textSecondary }}>
              Manage teams, divisions, and settings
            </p>
          </div>
          <button
            onClick={handleAddTeam}
            className="flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors"
            style={{ backgroundColor: theme.colors.yellow, color: theme.colors.background }}
          >
            <Plus className="w-4 h-4" />
            Add Team
          </button>
        </div>

        {/* Own Teams Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Home className="w-5 h-5" style={{ color: theme.colors.yellow }} />
            <h2 className="text-lg font-semibold" style={{ color: theme.colors.textPrimary }}>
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
            <div
              className="rounded p-6 text-center"
              style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}
            >
              <Home className="w-10 h-10 mx-auto mb-3" style={{ color: theme.colors.textMuted }} />
              <p style={{ color: theme.colors.textSecondary }}>No teams marked as your own</p>
              <p className="text-sm mt-1" style={{ color: theme.colors.textMuted }}>
                Add a team and mark it as &quot;Our Team&quot; to manage rosters and formations
              </p>
            </div>
          )}
        </div>

        {/* Opponent Teams Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5" style={{ color: theme.colors.textSecondary }} />
            <h2 className="text-lg font-semibold" style={{ color: theme.colors.textPrimary }}>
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
            <div
              className="rounded p-6 text-center"
              style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}
            >
              <Users className="w-10 h-10 mx-auto mb-3" style={{ color: theme.colors.textMuted }} />
              <p style={{ color: theme.colors.textSecondary }}>No opponent teams added</p>
              <p className="text-sm mt-1" style={{ color: theme.colors.textMuted }}>
                Add opponent teams for scheduling matches
              </p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded p-4" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
            <div className="text-2xl font-bold" style={{ color: theme.colors.yellow }}>{teams.length}</div>
            <div className="text-sm" style={{ color: theme.colors.textSecondary }}>Total Teams</div>
          </div>
          <div className="rounded p-4" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
            <div className="text-2xl font-bold" style={{ color: theme.colors.available }}>{ownTeams.length}</div>
            <div className="text-sm" style={{ color: theme.colors.textSecondary }}>Your Teams</div>
          </div>
          <div className="rounded p-4" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
            <div className="text-2xl font-bold" style={{ color: theme.colors.blue }}>{opponentTeams.length}</div>
            <div className="text-sm" style={{ color: theme.colors.textSecondary }}>Opponents</div>
          </div>
          <div className="rounded p-4" style={{ backgroundColor: theme.colors.cardBg, border: `1px solid ${theme.colors.border}` }}>
            <div className="text-2xl font-bold" style={{ color: theme.colors.purple }}>
              {[...new Set(teams.map(t => t.division))].length}
            </div>
            <div className="text-sm" style={{ color: theme.colors.textSecondary }}>Divisions</div>
          </div>
        </div>

        {/* Modal */}
        {renderTeamModal()}
      </div>
    </div>
  )
}

export default AdminPage
