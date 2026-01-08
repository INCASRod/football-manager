import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { storageService } from '../services/storageService'

/**
 * Hook for managing teams with Supabase
 * Includes logo upload and full CRUD functionality
 */
export function useTeams() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch all teams
  const fetchTeams = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      // Fallback to default teams
      return [
        { id: '1', name: 'Cavaliers', logoUrl: null, homeAddress: '', division: 'Division 1', isOwnTeam: true },
        { id: '2', name: 'Cannons', logoUrl: null, homeAddress: '', division: 'Division 1', isOwnTeam: true }
      ]
    }

    const { data, error } = await supabase
      .from('teams')
      .select('*')
      .order('name')

    if (error) throw error

    return (data || []).map(team => ({
      id: team.id,
      name: team.name,
      logoUrl: team.logo_url,
      homeAddress: team.home_address || '',
      division: team.division || 'Division 1',
      isOwnTeam: team.is_own_team || false
    }))
  }, [])

  // Initial load
  useEffect(() => {
    const loadTeams = async () => {
      try {
        setLoading(true)
        const data = await fetchTeams()
        setTeams(data)
      } catch (err) {
        console.error('Error loading teams:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadTeams()
  }, [fetchTeams])

  // Real-time subscription
  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const channel = supabase
      .channel('teams-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        async () => {
          const updated = await fetchTeams()
          setTeams(updated)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchTeams])

  // Create a new team
  const createTeam = useCallback(async (teamData, logoFile = null) => {
    if (!isSupabaseConfigured()) {
      const newTeam = {
        id: crypto.randomUUID(),
        name: teamData.name,
        logoUrl: null,
        homeAddress: teamData.homeAddress || '',
        division: teamData.division || 'Division 1',
        isOwnTeam: teamData.isOwnTeam || false
      }
      setTeams(prev => [...prev, newTeam])
      return newTeam
    }

    // Insert team
    const { data: newTeam, error } = await supabase
      .from('teams')
      .insert({
        name: teamData.name,
        home_address: teamData.homeAddress || null,
        division: teamData.division || 'Division 1',
        is_own_team: teamData.isOwnTeam || false
      })
      .select()
      .single()

    if (error) throw error

    // Upload logo if provided
    let logoUrl = null
    if (logoFile && newTeam) {
      logoUrl = await storageService.uploadTeamLogo(newTeam.id, logoFile)
      await supabase
        .from('teams')
        .update({ logo_url: logoUrl })
        .eq('id', newTeam.id)
    }

    // Immediately update local state
    const transformedTeam = {
      id: newTeam.id,
      name: newTeam.name,
      logoUrl: logoUrl,
      homeAddress: newTeam.home_address || '',
      division: newTeam.division || 'Division 1',
      isOwnTeam: newTeam.is_own_team || false
    }

    setTeams(prev => [...prev, transformedTeam])

    return newTeam
  }, [])

  // Update a team
  const updateTeam = useCallback(async (teamId, updates, logoFile = null) => {
    if (!isSupabaseConfigured()) {
      setTeams(prev => prev.map(team =>
        team.id === teamId ? { ...team, ...updates } : team
      ))
      return
    }

    const updateData = {}
    if (updates.name !== undefined) updateData.name = updates.name
    if (updates.homeAddress !== undefined) updateData.home_address = updates.homeAddress
    if (updates.division !== undefined) updateData.division = updates.division
    if (updates.isOwnTeam !== undefined) updateData.is_own_team = updates.isOwnTeam

    // Upload new logo if provided
    let logoUrl = undefined
    if (logoFile) {
      logoUrl = await storageService.uploadTeamLogo(teamId, logoFile)
      updateData.logo_url = logoUrl
    }

    if (Object.keys(updateData).length > 0) {
      const { error } = await supabase
        .from('teams')
        .update(updateData)
        .eq('id', teamId)

      if (error) throw error
    }

    // Immediately update local state
    setTeams(prev => prev.map(team => {
      if (team.id !== teamId) return team
      return {
        ...team,
        ...updates,
        logoUrl: logoUrl !== undefined ? logoUrl : team.logoUrl
      }
    }))
  }, [])

  // Delete a team
  const deleteTeam = useCallback(async (teamId) => {
    if (!isSupabaseConfigured()) {
      setTeams(prev => prev.filter(t => t.id !== teamId))
      return
    }

    // Delete logo from storage first
    await storageService.deleteTeamLogo(teamId)

    // Delete team record
    const { error } = await supabase
      .from('teams')
      .delete()
      .eq('id', teamId)

    if (error) throw error

    // Immediately update local state
    setTeams(prev => prev.filter(t => t.id !== teamId))
  }, [])

  // Upload team logo (admin only - enforced in UI)
  const uploadTeamLogo = useCallback(async (teamId, file) => {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured')
    }

    // Validate file
    const validation = storageService.validateImageFile(file)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    // Upload to storage
    const logoUrl = await storageService.uploadTeamLogo(teamId, file)

    // Update team record
    const { error } = await supabase
      .from('teams')
      .update({ logo_url: logoUrl })
      .eq('id', teamId)

    if (error) throw error

    // Immediately update local state
    setTeams(prev => prev.map(team =>
      team.id === teamId ? { ...team, logoUrl } : team
    ))

    return logoUrl
  }, [])

  // Get team by name
  const getTeamByName = useCallback((name) => {
    return teams.find(t => t.name === name)
  }, [teams])

  // Get team by ID
  const getTeamById = useCallback((id) => {
    return teams.find(t => t.id === id)
  }, [teams])

  // Get own teams (for home/away selection)
  const getOwnTeams = useCallback(() => {
    return teams.filter(t => t.isOwnTeam)
  }, [teams])

  // Get opponent teams (not own teams)
  const getOpponentTeams = useCallback(() => {
    return teams.filter(t => !t.isOwnTeam)
  }, [teams])

  return {
    teams,
    loading,
    error,
    createTeam,
    updateTeam,
    deleteTeam,
    uploadTeamLogo,
    getTeamByName,
    getTeamById,
    getOwnTeams,
    getOpponentTeams,
    refetch: fetchTeams
  }
}

export default useTeams
