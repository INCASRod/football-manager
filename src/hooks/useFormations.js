import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Hook for managing formations with Supabase real-time sync
 */
export function useFormations() {
  const [formations, setFormations] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch all formations with team data
  const fetchFormations = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      const saved = localStorage.getItem('donvaleFormations')
      return saved ? JSON.parse(saved) : {
        Cavaliers: {
          system: '4-4-2',
          starters: {},
          subs: []
        },
        Cannons: {
          system: '4-3-3',
          starters: {},
          subs: []
        }
      }
    }

    const { data, error } = await supabase
      .from('formations')
      .select(`
        *,
        team:teams(id, name)
      `)

    if (error) throw error

    // Convert to object keyed by team name
    const formationsObj = {}
    for (const formation of (data || [])) {
      if (formation.team?.name) {
        formationsObj[formation.team.name] = {
          id: formation.id,
          teamId: formation.team_id,
          system: formation.system || '4-4-2',
          starters: formation.starters || {},
          subs: formation.subs || []
        }
      }
    }

    return formationsObj
  }, [])

  // Initial load
  useEffect(() => {
    const loadFormations = async () => {
      try {
        setLoading(true)
        const data = await fetchFormations()
        setFormations(data)
      } catch (err) {
        console.error('Error loading formations:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadFormations()
  }, [fetchFormations])

  // Real-time subscription
  useEffect(() => {
    if (!isSupabaseConfigured()) return

    const channel = supabase
      .channel('formations-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'formations' },
        async () => {
          const updated = await fetchFormations()
          setFormations(updated)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchFormations])

  // Update formation (admin only - enforced in UI)
  const updateFormation = useCallback(async (teamName, updates) => {
    if (!isSupabaseConfigured()) {
      // Fallback to localStorage
      setFormations(prev => {
        const updated = {
          ...prev,
          [teamName]: {
            ...prev[teamName],
            ...updates
          }
        }
        localStorage.setItem('donvaleFormations', JSON.stringify(updated))
        return updated
      })
      return
    }

    const formation = formations[teamName]
    if (!formation?.id) {
      throw new Error(`Formation not found for team: ${teamName}`)
    }

    const updateData = {}
    if (updates.system !== undefined) updateData.system = updates.system
    if (updates.starters !== undefined) updateData.starters = updates.starters
    if (updates.subs !== undefined) updateData.subs = updates.subs

    const { error } = await supabase
      .from('formations')
      .update(updateData)
      .eq('id', formation.id)

    if (error) throw error
  }, [formations])

  // Update formation system (e.g., 4-4-2 to 4-3-3)
  const setFormationSystem = useCallback(async (teamName, system) => {
    await updateFormation(teamName, { system, starters: {}, subs: [] })
  }, [updateFormation])

  // Update starters
  const setStarters = useCallback(async (teamName, starters) => {
    await updateFormation(teamName, { starters })
  }, [updateFormation])

  // Update subs
  const setSubs = useCallback(async (teamName, subs) => {
    await updateFormation(teamName, { subs })
  }, [updateFormation])

  // Reset formation
  const resetFormation = useCallback(async (teamName) => {
    const currentSystem = formations[teamName]?.system || '4-4-2'
    await updateFormation(teamName, {
      system: currentSystem,
      starters: {},
      subs: []
    })
  }, [formations, updateFormation])

  // Legacy setter for compatibility with existing Formation3D component
  const setFormationsCompat = useCallback((updater) => {
    if (typeof updater === 'function') {
      setFormations(prev => {
        const newFormations = updater(prev)
        // Also persist to Supabase if configured
        if (isSupabaseConfigured()) {
          // Find which team changed and update
          Object.keys(newFormations).forEach(teamName => {
            const oldFormation = prev[teamName]
            const newFormation = newFormations[teamName]
            if (JSON.stringify(oldFormation) !== JSON.stringify(newFormation)) {
              updateFormation(teamName, {
                system: newFormation.system,
                starters: newFormation.starters,
                subs: newFormation.subs
              }).catch(console.error)
            }
          })
        } else {
          localStorage.setItem('donvaleFormations', JSON.stringify(newFormations))
        }
        return newFormations
      })
    } else {
      setFormations(updater)
      if (!isSupabaseConfigured()) {
        localStorage.setItem('donvaleFormations', JSON.stringify(updater))
      }
    }
  }, [updateFormation])

  return {
    formations,
    loading,
    error,
    updateFormation,
    setFormationSystem,
    setStarters,
    setSubs,
    resetFormation,
    setFormations: setFormationsCompat,
    refetch: fetchFormations
  }
}

export default useFormations
