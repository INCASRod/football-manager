// Design tokens from Core Architecture document
export const theme = {
  colors: {
    // Background colors
    background: '#1E2329',
    sidebar: '#15191C',

    // Accent colors
    yellow: '#FFC81B',
    purple: '#A752AB',
    green: '#7FFA03',
    blue: '#03B0FA',
    teal: '#339966',

    // Position colors
    defence: '#DB5C2D',
    midfield: '#7FFA03',
    forward: '#8F03FA',

    // UI colors
    white: '#FFFFFF',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.7)',
    textMuted: 'rgba(255, 255, 255, 0.5)',
    border: 'rgba(255, 255, 255, 0.1)',
    cardBg: 'rgba(255, 255, 255, 0.05)',

    // Status colors
    available: '#22C55E',
    unavailable: '#EF4444',
  },

  // Position mapping to colors
  positionColors: {
    GK: '#DB5C2D',
    RB: '#DB5C2D',
    LB: '#DB5C2D',
    CB: '#DB5C2D',
    CDM: '#7FFA03',
    CM: '#7FFA03',
    CAM: '#7FFA03',
    LM: '#7FFA03',
    RM: '#7FFA03',
    MID: '#7FFA03',
    RW: '#8F03FA',
    LW: '#8F03FA',
    ST: '#8F03FA',
    CF: '#8F03FA',
  },

  // Position options for player selection
  positions: [
    'GK', 'RB', 'LB', 'CB', 'CDM', 'LM', 'RM', 'RW', 'LW', 'CAM', 'MID', 'ST', 'CF'
  ],

  // All available formations grouped by style
  formations: {
    defensive: [
      '5-4-1',
      '5-3-2',
    ],
    balanced: [
      '4-5-1',
      '4-4-2',
      '4-4-1-1',
      '4-3-3',
      '4-1-4-1',
      '4-2-3-1',
      '4-3-2-1',
      '4-1-2-1-2',
      '3-5-2',
      '3-4-3',
    ],
    attacking: [
      '4-2-4',
      '3-4-3',
      '4-3-3',
      '3-3-4',
    ],
    unconventional: [
      '3-3-3-1',
      '4-6-0',
      '3-6-1',
      '2-3-5',
    ],
  },
}

// CSS class helpers
export const getPositionColor = (position) => {
  return theme.positionColors[position] || theme.colors.textMuted
}

export const getPositionType = (position) => {
  const defencePositions = ['GK', 'RB', 'LB', 'CB']
  const midfieldPositions = ['CDM', 'CM', 'CAM', 'LM', 'RM', 'MID']
  const forwardPositions = ['RW', 'LW', 'ST', 'CF']

  if (defencePositions.includes(position)) return 'defence'
  if (midfieldPositions.includes(position)) return 'midfield'
  if (forwardPositions.includes(position)) return 'forward'
  return 'unknown'
}

export default theme
