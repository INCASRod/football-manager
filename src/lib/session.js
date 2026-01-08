// Session management for player ownership
// Links browser sessions to player records for self-editing

const SESSION_KEY = 'donvale-player-session'

/**
 * Get or create a unique session ID for this browser
 * @returns {string} UUID session identifier
 */
export const getSessionId = () => {
  let sessionId = localStorage.getItem(SESSION_KEY)
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, sessionId)
  }
  return sessionId
}

/**
 * Clear the session ID (useful for testing)
 */
export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY)
}

/**
 * Check if a player belongs to the current session
 * @param {string} playerSessionId - The session ID stored on the player record
 * @returns {boolean} True if this player belongs to current session
 */
export const isOwnPlayer = (playerSessionId) => {
  if (!playerSessionId) return false
  return playerSessionId === getSessionId()
}
