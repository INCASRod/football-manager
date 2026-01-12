import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const DEFAULT_CLUB = {
  name: 'Donvale FC',
  logoUrl: null
}

/**
 * Hook for managing club settings
 * Stores in localStorage with optional Supabase sync
 */
export function useClubSettings() {
  const [club, setClub] = useState(DEFAULT_CLUB)
  const [loading, setLoading] = useState(true)

  // Load club settings
  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true)
      try {
        if (isSupabaseConfigured()) {
          // Try to load from Supabase settings table
          const { data } = await supabase
            .from('settings')
            .select('*')
            .eq('key', 'club')
            .single()

          if (data?.value) {
            setClub(data.value)
            // Also update localStorage as cache
            localStorage.setItem('donvaleClubSettings', JSON.stringify(data.value))
          } else {
            // Fall back to localStorage
            const saved = localStorage.getItem('donvaleClubSettings')
            if (saved) {
              setClub(JSON.parse(saved))
            }
          }
        } else {
          // Load from localStorage only
          const saved = localStorage.getItem('donvaleClubSettings')
          if (saved) {
            setClub(JSON.parse(saved))
          }
        }
      } catch (err) {
        // Fall back to localStorage on error
        const saved = localStorage.getItem('donvaleClubSettings')
        if (saved) {
          setClub(JSON.parse(saved))
        }
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [])

  // Update club settings
  const updateClub = useCallback(async (updates) => {
    const newClub = { ...club, ...updates }
    setClub(newClub)

    // Always save to localStorage
    localStorage.setItem('donvaleClubSettings', JSON.stringify(newClub))

    // Try to save to Supabase if configured
    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('settings')
          .upsert({
            key: 'club',
            value: newClub
          }, {
            onConflict: 'key'
          })
      } catch (err) {
        console.error('Error saving club settings to Supabase:', err)
        // Already saved to localStorage, so no action needed
      }
    }
  }, [club])

  return {
    club,
    loading,
    updateClub
  }
}

export default useClubSettings
