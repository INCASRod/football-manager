import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Storage service for uploading and managing images in Supabase Storage
 */
export const storageService = {
  /**
   * Upload a player avatar
   * @param {string} playerId - Player UUID
   * @param {File} file - Image file to upload
   * @returns {Promise<string>} Public URL of the uploaded avatar
   */
  async uploadAvatar(playerId, file) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured')
    }

    const fileExt = file.name.split('.').pop().toLowerCase()
    const fileName = `${playerId}/avatar.${fileExt}`

    const { error } = await supabase.storage
      .from('player-avatars')
      .upload(fileName, file, {
        upsert: true,
        contentType: file.type
      })

    if (error) throw error

    const { data: urlData } = supabase.storage
      .from('player-avatars')
      .getPublicUrl(fileName)

    // Add cache-busting timestamp
    return `${urlData.publicUrl}?t=${Date.now()}`
  },

  /**
   * Upload a team logo
   * @param {string} teamId - Team UUID
   * @param {File} file - Image file to upload
   * @returns {Promise<string>} Public URL of the uploaded logo
   */
  async uploadTeamLogo(teamId, file) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured')
    }

    const fileExt = file.name.split('.').pop().toLowerCase()
    const fileName = `${teamId}/logo.${fileExt}`

    const { error } = await supabase.storage
      .from('team-logos')
      .upload(fileName, file, {
        upsert: true,
        contentType: file.type
      })

    if (error) throw error

    const { data: urlData } = supabase.storage
      .from('team-logos')
      .getPublicUrl(fileName)

    // Add cache-busting timestamp
    return `${urlData.publicUrl}?t=${Date.now()}`
  },

  /**
   * Delete a player's avatar
   * @param {string} playerId - Player UUID
   */
  async deleteAvatar(playerId) {
    if (!isSupabaseConfigured()) return

    // Try to delete common image extensions
    const extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg']
    const filesToDelete = extensions.map(ext => `${playerId}/avatar.${ext}`)

    await supabase.storage
      .from('player-avatars')
      .remove(filesToDelete)
  },

  /**
   * Delete a team's logo
   * @param {string} teamId - Team UUID
   */
  async deleteTeamLogo(teamId) {
    if (!isSupabaseConfigured()) return

    // Try to delete common image extensions
    const extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg']
    const filesToDelete = extensions.map(ext => `${teamId}/logo.${ext}`)

    await supabase.storage
      .from('team-logos')
      .remove(filesToDelete)
  },

  /**
   * Validate image file
   * @param {File} file - File to validate
   * @returns {{valid: boolean, error?: string}}
   */
  validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    const maxSize = 5 * 1024 * 1024 // 5MB

    if (!validTypes.includes(file.type)) {
      return { valid: false, error: 'Please upload a valid image (JPG, PNG, GIF, WebP, or SVG)' }
    }

    if (file.size > maxSize) {
      return { valid: false, error: 'Image must be less than 5MB' }
    }

    return { valid: true }
  }
}

export default storageService
