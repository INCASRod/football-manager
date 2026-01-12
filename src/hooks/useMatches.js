import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Hook for managing matches with Supabase
 * Includes availability tracking
 */
export function useMatches() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch all matches with team data and availability
  const fetchMatches = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const saved = localStorage.getItem('donvaleMatches')
      return saved ? JSON.parse(saved) : []
    }

    const { data, error } = await supabase
      .from('matches')
      .select(`
        *,
        home_team:teams!matches_home_team_id_fkey(id, name, logo_url),
        away_team:teams!matches_away_team_id_fkey(id, name, logo_url),
        availability:match_availability(player_id, status)
      `)
      .order('date', { ascending: true })

    if (error) throw error

    return (data || []).map(match => ({
      id: match.id,
      title: match.title,
      homeTeam: match.home_team?.name || '',
      homeTeamId: match.home_team_id,
      homeTeamLogo: match.home_team?.logo_url,
      awayTeam: match.away_team?.name || '',
      awayTeamId: match.away_team_id,
      awayTeamLogo: match.away_team?.logo_url,
      date: match.date,
      time: match.time,
      venue: match.venue,
      // Match-specific formation (stored as JSON in DB)
      formation: match.formation || { system: '4-4-2', starters: {}, subs: [] },
      // Convert availability array to object keyed by player_id
      availability: (match.availability || []).reduce((acc, av) => {
        acc[av.player_id] = av.status
        return acc
      }, {})
    }))
  }, [])

  // Initial load
  useEffect(() => {
    const loadMatches = async () => {
      try {
        setLoading(true)
        const data = await fetchMatches()
        setMatches(data)
      } catch (err) {
        console.error('Error loading matches:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadMatches()
  }, [fetchMatches])

  // Real-time subscription for matches and availability
  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const channel = supabase
      .channel('matches-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        async () => {
          const updated = await fetchMatches()
          setMatches(updated)
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'match_availability' },
        async () => {
          const updated = await fetchMatches()
          setMatches(updated)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchMatches])

  // Add a new match (admin only - enforced in UI)
  const addMatch = useCallback(async (matchData, teams) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const newMatch = {
        ...matchData,
        id: crypto.randomUUID(),
        availability: {}
      }
      setMatches(prev => {
        const updated = [...prev, newMatch]
        localStorage.setItem('donvaleMatches', JSON.stringify(updated))
        return updated
      })
      return newMatch
    }

    // Find team IDs
    const homeTeam = teams.find(t => t.name === matchData.homeTeam)
    const awayTeam = teams.find(t => t.name === matchData.awayTeam)

    const { data, error } = await supabase
      .from('matches')
      .insert({
        title: matchData.title,
        home_team_id: homeTeam?.id || null,
        away_team_id: awayTeam?.id || null,
        date: matchData.date || null,
        time: matchData.time || null,
        venue: matchData.venue || null
      })
      .select()
      .single()

    if (error) throw error

    // Immediately update local state
    const newMatch = {
      id: data.id,
      title: data.title,
      homeTeam: matchData.homeTeam,
      homeTeamId: homeTeam?.id,
      homeTeamLogo: homeTeam?.logoUrl,
      awayTeam: matchData.awayTeam,
      awayTeamId: awayTeam?.id,
      awayTeamLogo: awayTeam?.logoUrl,
      date: data.date,
      time: data.time,
      venue: data.venue,
      availability: {}
    }
    setMatches(prev => [...prev, newMatch])

    return data
  }, [])

  // Update a match (admin only - enforced in UI)
  const updateMatch = useCallback(async (matchId, updates, teams) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setMatches(prev => {
        const updated = prev.map(m =>
          m.id === matchId ? { ...m, ...updates } : m
        )
        localStorage.setItem('donvaleMatches', JSON.stringify(updated))
        return updated
      })
      return
    }

    const updateData = {}

    if (updates.title !== undefined) updateData.title = updates.title
    if (updates.date !== undefined) updateData.date = updates.date
    if (updates.time !== undefined) updateData.time = updates.time
    if (updates.venue !== undefined) updateData.venue = updates.venue

    if (updates.homeTeam !== undefined) {
      const homeTeam = teams.find(t => t.name === updates.homeTeam)
      updateData.home_team_id = homeTeam?.id || null
    }

    if (updates.awayTeam !== undefined) {
      const awayTeam = teams.find(t => t.name === updates.awayTeam)
      updateData.away_team_id = awayTeam?.id || null
    }

    const { error } = await supabase
      .from('matches')
      .update(updateData)
      .eq('id', matchId)

    if (error) throw error
  }, [])

  // Delete a match (admin only - enforced in UI)
  const deleteMatch = useCallback(async (matchId) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setMatches(prev => {
        const updated = prev.filter(m => m.id !== matchId)
        localStorage.setItem('donvaleMatches', JSON.stringify(updated))
        return updated
      })
      return
    }

    const { error } = await supabase
      .from('matches')
      .delete()
      .eq('id', matchId)

    if (error) throw error
  }, [])

  // Set player availability for a match
  const setAvailability = useCallback(async (matchId, playerId, status) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setMatches(prev => {
        const updated = prev.map(m => {
          if (m.id !== matchId) return m
          return {
            ...m,
            availability: {
              ...m.availability,
              [playerId]: status
            }
          }
        })
        localStorage.setItem('donvaleMatches', JSON.stringify(updated))
        return updated
      })
      return
    }

    // Immediately update local state
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m
      return {
        ...m,
        availability: {
          ...m.availability,
          [playerId]: status
        }
      }
    }))

    if (status === undefined || status === null) {
      // Delete availability record
      const { error } = await supabase
        .from('match_availability')
        .delete()
        .eq('match_id', matchId)
        .eq('player_id', playerId)

      if (error) {
        // Revert on error
        const updated = await fetchMatches()
        setMatches(updated)
        throw error
      }
    } else {
      // Upsert availability
      const { error } = await supabase
        .from('match_availability')
        .upsert({
          match_id: matchId,
          player_id: playerId,
          status: status
        }, {
          onConflict: 'match_id,player_id'
        })

      if (error) {
        // Revert on error
        const updated = await fetchMatches()
        setMatches(updated)
        throw error
      }
    }
  }, [fetchMatches])

  // Update match formation (admin only - enforced in UI)
  const setMatchFormation = useCallback(async (matchId, formation) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setMatches(prev => {
        const updated = prev.map(m => {
          if (m.id !== matchId) return m
          return { ...m, formation }
        })
        localStorage.setItem('donvaleMatches', JSON.stringify(updated))
        return updated
      })
      return
    }

    // Immediately update local state
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m
      return { ...m, formation }
    }))

    const { error } = await supabase
      .from('matches')
      .update({ formation })
      .eq('id', matchId)

    if (error) {
      // Revert on error
      const updated = await fetchMatches()
      setMatches(updated)
      throw error
    }
  }, [fetchMatches])

  return {
    matches,
    loading,
    error,
    addMatch,
    updateMatch,
    deleteMatch,
    setAvailability,
    setMatchFormation,
    refetch: fetchMatches
  }
}

export default useMatches
