import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { getSessionId, isOwnPlayer } from '../lib/session'
import { storageService } from '../services/storageService'

/**
 * Hook for managing players with Supabase real-time sync
 * Falls back to localStorage if Supabase is not configured
 */
export function usePlayers() {
  const [players, setPlayers] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch teams first (needed to map team names to IDs)
  const fetchTeams = useCallback(async () => {
    if (!isSupabaseConfigured()) return []

    const { data, error } = await supabase
      .from('teams')
      .select('*')
      .order('name')

    if (error) throw error
    return data || []
  }, [])

  // Fetch all players with team data
  const fetchPlayers = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const saved = localStorage.getItem('donvalePlayers')
      return saved ? JSON.parse(saved) : []
    }

    const { data, error } = await supabase
      .from('players')
      .select(`
        *,
        team:teams!players_team_id_fkey(id, name, logo_url),
        preferred_team:teams!players_preferred_team_id_fkey(id, name, logo_url)
      `)
      .order('name')

    if (error) throw error

    // Transform data to match existing app structure
    return (data || []).map(player => ({
      id: player.id,
      name: player.name,
      team: player.team?.name || 'Cavaliers',
      teamId: player.team_id,
      preferred: player.preferred_team?.name || player.team?.name || 'Cavaliers',
      preferredTeamId: player.preferred_team_id,
      flex: player.flex || false,
      number: player.number,
      position: player.position,
      avatarUrl: player.avatar_url,
      sessionId: player.session_id,
      createdAt: player.created_at
    }))
  }, [])

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [teamsData, playersData] = await Promise.all([
          fetchTeams(),
          fetchPlayers()
        ])
        setTeams(teamsData)
        setPlayers(playersData)
      } catch (err) {
        console.error('Error loading players:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [fetchTeams, fetchPlayers])

  // Real-time subscription
  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const channel = supabase
      .channel('players-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'players' },
        async () => {
          // Refetch all players on any change
          const updated = await fetchPlayers()
          setPlayers(updated)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchPlayers])

  // Get team ID by name
  const getTeamId = useCallback((teamName) => {
    const team = teams.find(t => t.name === teamName)
    return team?.id || null
  }, [teams])

  // Get team name by ID
  const getTeamName = useCallback((teamId) => {
    const team = teams.find(t => t.id === teamId)
    return team?.name || null
  }, [teams])

  // Add a new player
  const addPlayer = useCallback(async (playerData, avatarFile = null) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const newPlayer = {
        ...playerData,
        id: crypto.randomUUID(),
        sessionId: getSessionId()
      }
      setPlayers(prev => {
        const updated = [...prev, newPlayer]
        localStorage.setItem('donvalePlayers', JSON.stringify(updated))
        return updated
      })
      return newPlayer
    }

    const sessionId = getSessionId()
    const teamId = getTeamId(playerData.team)
    const preferredTeamId = getTeamId(playerData.preferred || playerData.team)

    // Insert player
    const { data: newPlayer, error } = await supabase
      .from('players')
      .insert({
        name: playerData.name,
        team_id: teamId,
        preferred_team_id: preferredTeamId,
        flex: playerData.flex || false,
        number: playerData.number || null,
        position: playerData.position || null,
        session_id: sessionId
      })
      .select()
      .single()

    if (error) throw error

    // Upload avatar if provided
    let avatarUrl = null
    if (avatarFile && newPlayer) {
      avatarUrl = await storageService.uploadAvatar(newPlayer.id, avatarFile)
      await supabase
        .from('players')
        .update({ avatar_url: avatarUrl })
        .eq('id', newPlayer.id)
    }

    // Immediately update local state
    const transformedPlayer = {
      id: newPlayer.id,
      name: newPlayer.name,
      team: playerData.team,
      teamId: teamId,
      preferred: playerData.preferred || playerData.team,
      preferredTeamId: preferredTeamId,
      flex: newPlayer.flex || false,
      number: newPlayer.number,
      position: newPlayer.position,
      avatarUrl: avatarUrl,
      sessionId: sessionId,
      createdAt: newPlayer.created_at
    }

    setPlayers(prev => [...prev, transformedPlayer])

    return newPlayer
  }, [getTeamId])

  // Update a player
  const updatePlayer = useCallback(async (playerId, updates, avatarFile = null) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setPlayers(prev => {
        const updated = prev.map(p =>
          p.id === playerId ? { ...p, ...updates } : p
        )
        localStorage.setItem('donvalePlayers', JSON.stringify(updated))
        return updated
      })
      return
    }

    const updateData = {
      name: updates.name,
      team_id: updates.team ? getTeamId(updates.team) : undefined,
      preferred_team_id: updates.preferred ? getTeamId(updates.preferred) : undefined,
      flex: updates.flex,
      number: updates.number,
      position: updates.position
    }

    // Remove undefined values
    Object.keys(updateData).forEach(key =>
      updateData[key] === undefined && delete updateData[key]
    )

    // Upload new avatar if provided
    let avatarUrl = undefined
    if (avatarFile) {
      avatarUrl = await storageService.uploadAvatar(playerId, avatarFile)
      updateData.avatar_url = avatarUrl
    }

    const { error } = await supabase
      .from('players')
      .update(updateData)
      .eq('id', playerId)

    if (error) throw error

    // Immediately update local state
    setPlayers(prev => prev.map(p => {
      if (p.id !== playerId) return p
      return {
        ...p,
        ...updates,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : p.avatarUrl
      }
    }))
  }, [getTeamId])

  // Delete a player
  const deletePlayer = useCallback(async (playerId) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setPlayers(prev => {
        const updated = prev.filter(p => p.id !== playerId)
        localStorage.setItem('donvalePlayers', JSON.stringify(updated))
        return updated
      })
      return
    }

    // Delete avatar from storage
    await storageService.deleteAvatar(playerId)

    // Delete player record
    const { error } = await supabase
      .from('players')
      .delete()
      .eq('id', playerId)

    if (error) throw error

    // Immediately update local state
    setPlayers(prev => prev.filter(p => p.id !== playerId))
  }, [])

  // Check if current user can edit a player
  const canEditPlayer = useCallback((player, isAdmin) => {
    if (isAdmin) return true
    return isOwnPlayer(player.sessionId)
  }, [])

  return {
    players,
    teams,
    loading,
    error,
    addPlayer,
    updatePlayer,
    deletePlayer,
    canEditPlayer,
    refetch: fetchPlayers
  }
}

export default usePlayers
