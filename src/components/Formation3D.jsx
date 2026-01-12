import { useState, useEffect } from 'react'
import { DndContext, DragOverlay, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { ChevronLeft, ChevronRight, RotateCcw, Check, AlertCircle } from 'lucide-react'

// All formation definitions with positions as percentages (0-100)
const FORMATIONS = {
  // Defensive
  '5-4-1': {
    name: '5-4-1', category: 'Defensive',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LWB', label: 'LWB', x: 10, y: 70 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'RWB', label: 'RWB', x: 90, y: 70 },
      { id: 'LM', label: 'LM', x: 15, y: 50 },
      { id: 'CM1', label: 'CM', x: 38, y: 52 },
      { id: 'CM2', label: 'CM', x: 62, y: 52 },
      { id: 'RM', label: 'RM', x: 85, y: 50 },
      { id: 'ST', label: 'ST', x: 50, y: 20 },
    ]
  },
  '5-3-2': {
    name: '5-3-2', category: 'Defensive',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LWB', label: 'LWB', x: 10, y: 70 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'RWB', label: 'RWB', x: 90, y: 70 },
      { id: 'CM1', label: 'CM', x: 30, y: 50 },
      { id: 'CM2', label: 'CM', x: 50, y: 52 },
      { id: 'CM3', label: 'CM', x: 70, y: 50 },
      { id: 'ST1', label: 'ST', x: 38, y: 22 },
      { id: 'ST2', label: 'ST', x: 62, y: 22 },
    ]
  },
  // Balanced
  '4-5-1': {
    name: '4-5-1', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'LM', label: 'LM', x: 12, y: 48 },
      { id: 'CM1', label: 'CM', x: 30, y: 50 },
      { id: 'CM2', label: 'CM', x: 50, y: 45 },
      { id: 'CM3', label: 'CM', x: 70, y: 50 },
      { id: 'RM', label: 'RM', x: 88, y: 48 },
      { id: 'ST', label: 'ST', x: 50, y: 20 },
    ]
  },
  '4-4-2': {
    name: '4-4-2', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'LM', label: 'LM', x: 15, y: 50 },
      { id: 'CM1', label: 'CM', x: 38, y: 52 },
      { id: 'CM2', label: 'CM', x: 62, y: 52 },
      { id: 'RM', label: 'RM', x: 85, y: 50 },
      { id: 'ST1', label: 'ST', x: 38, y: 22 },
      { id: 'ST2', label: 'ST', x: 62, y: 22 },
    ]
  },
  '4-4-1-1': {
    name: '4-4-1-1', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'LM', label: 'LM', x: 15, y: 52 },
      { id: 'CM1', label: 'CM', x: 38, y: 55 },
      { id: 'CM2', label: 'CM', x: 62, y: 55 },
      { id: 'RM', label: 'RM', x: 85, y: 52 },
      { id: 'CAM', label: 'CAM', x: 50, y: 35 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
    ]
  },
  '4-3-3': {
    name: '4-3-3', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CM1', label: 'CM', x: 25, y: 50 },
      { id: 'CM2', label: 'CM', x: 50, y: 55 },
      { id: 'CM3', label: 'CM', x: 75, y: 50 },
      { id: 'LW', label: 'LW', x: 18, y: 25 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
      { id: 'RW', label: 'RW', x: 82, y: 25 },
    ]
  },
  '4-1-4-1': {
    name: '4-1-4-1', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CDM', label: 'CDM', x: 50, y: 60 },
      { id: 'LM', label: 'LM', x: 15, y: 42 },
      { id: 'CM1', label: 'CM', x: 38, y: 45 },
      { id: 'CM2', label: 'CM', x: 62, y: 45 },
      { id: 'RM', label: 'RM', x: 85, y: 42 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
    ]
  },
  '4-2-3-1': {
    name: '4-2-3-1', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CDM1', label: 'CDM', x: 38, y: 58 },
      { id: 'CDM2', label: 'CDM', x: 62, y: 58 },
      { id: 'LM', label: 'LM', x: 18, y: 38 },
      { id: 'CAM', label: 'CAM', x: 50, y: 40 },
      { id: 'RM', label: 'RM', x: 82, y: 38 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
    ]
  },
  '4-3-2-1': {
    name: '4-3-2-1', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CM1', label: 'CM', x: 30, y: 55 },
      { id: 'CM2', label: 'CM', x: 50, y: 52 },
      { id: 'CM3', label: 'CM', x: 70, y: 55 },
      { id: 'CAM1', label: 'CAM', x: 35, y: 35 },
      { id: 'CAM2', label: 'CAM', x: 65, y: 35 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
    ]
  },
  '4-1-2-1-2': {
    name: '4-1-2-1-2', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CDM', label: 'CDM', x: 50, y: 62 },
      { id: 'CM1', label: 'CM', x: 35, y: 48 },
      { id: 'CM2', label: 'CM', x: 65, y: 48 },
      { id: 'CAM', label: 'CAM', x: 50, y: 35 },
      { id: 'ST1', label: 'ST', x: 38, y: 20 },
      { id: 'ST2', label: 'ST', x: 62, y: 20 },
    ]
  },
  '3-5-2': {
    name: '3-5-2', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'LWB', label: 'LWB', x: 10, y: 55 },
      { id: 'CM1', label: 'CM', x: 30, y: 50 },
      { id: 'CM2', label: 'CM', x: 50, y: 52 },
      { id: 'CM3', label: 'CM', x: 70, y: 50 },
      { id: 'RWB', label: 'RWB', x: 90, y: 55 },
      { id: 'ST1', label: 'ST', x: 38, y: 22 },
      { id: 'ST2', label: 'ST', x: 62, y: 22 },
    ]
  },
  '3-4-3': {
    name: '3-4-3', category: 'Balanced',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'LM', label: 'LM', x: 15, y: 50 },
      { id: 'CM1', label: 'CM', x: 38, y: 52 },
      { id: 'CM2', label: 'CM', x: 62, y: 52 },
      { id: 'RM', label: 'RM', x: 85, y: 50 },
      { id: 'LW', label: 'LW', x: 18, y: 25 },
      { id: 'ST', label: 'ST', x: 50, y: 20 },
      { id: 'RW', label: 'RW', x: 82, y: 25 },
    ]
  },
  // Attacking
  '4-2-4': {
    name: '4-2-4', category: 'Attacking',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'CM1', label: 'CM', x: 38, y: 52 },
      { id: 'CM2', label: 'CM', x: 62, y: 52 },
      { id: 'LW', label: 'LW', x: 12, y: 25 },
      { id: 'ST1', label: 'ST', x: 38, y: 20 },
      { id: 'ST2', label: 'ST', x: 62, y: 20 },
      { id: 'RW', label: 'RW', x: 88, y: 25 },
    ]
  },
  '3-3-4': {
    name: '3-3-4', category: 'Attacking',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'CM1', label: 'CM', x: 30, y: 52 },
      { id: 'CM2', label: 'CM', x: 50, y: 50 },
      { id: 'CM3', label: 'CM', x: 70, y: 52 },
      { id: 'LW', label: 'LW', x: 15, y: 25 },
      { id: 'ST1', label: 'ST', x: 38, y: 20 },
      { id: 'ST2', label: 'ST', x: 62, y: 20 },
      { id: 'RW', label: 'RW', x: 85, y: 25 },
    ]
  },
  // Unconventional
  '3-3-3-1': {
    name: '3-3-3-1', category: 'Unconventional',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'CM1', label: 'CM', x: 25, y: 58 },
      { id: 'CM2', label: 'CM', x: 50, y: 56 },
      { id: 'CM3', label: 'CM', x: 75, y: 58 },
      { id: 'AM1', label: 'AM', x: 25, y: 35 },
      { id: 'AM2', label: 'AM', x: 50, y: 33 },
      { id: 'AM3', label: 'AM', x: 75, y: 35 },
      { id: 'ST', label: 'ST', x: 50, y: 15 },
    ]
  },
  '4-6-0': {
    name: '4-6-0', category: 'Unconventional',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'LB', label: 'LB', x: 15, y: 75 },
      { id: 'CB1', label: 'CB', x: 38, y: 78 },
      { id: 'CB2', label: 'CB', x: 62, y: 78 },
      { id: 'RB', label: 'RB', x: 85, y: 75 },
      { id: 'LM', label: 'LM', x: 12, y: 45 },
      { id: 'CM1', label: 'CM', x: 30, y: 50 },
      { id: 'CM2', label: 'CM', x: 50, y: 48 },
      { id: 'CM3', label: 'CM', x: 70, y: 50 },
      { id: 'RM', label: 'RM', x: 88, y: 45 },
      { id: 'CF', label: 'CF', x: 50, y: 28 },
    ]
  },
  '3-6-1': {
    name: '3-6-1', category: 'Unconventional',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 28, y: 78 },
      { id: 'CB2', label: 'CB', x: 50, y: 80 },
      { id: 'CB3', label: 'CB', x: 72, y: 78 },
      { id: 'LWB', label: 'LWB', x: 10, y: 50 },
      { id: 'CM1', label: 'CM', x: 30, y: 55 },
      { id: 'CM2', label: 'CM', x: 50, y: 52 },
      { id: 'CM3', label: 'CM', x: 70, y: 55 },
      { id: 'RWB', label: 'RWB', x: 90, y: 50 },
      { id: 'CAM', label: 'CAM', x: 50, y: 35 },
      { id: 'ST', label: 'ST', x: 50, y: 18 },
    ]
  },
  '2-3-5': {
    name: '2-3-5', category: 'Unconventional',
    positions: [
      { id: 'GK', label: 'GK', x: 50, y: 92 },
      { id: 'CB1', label: 'CB', x: 35, y: 78 },
      { id: 'CB2', label: 'CB', x: 65, y: 78 },
      { id: 'CM1', label: 'CM', x: 25, y: 55 },
      { id: 'CM2', label: 'CM', x: 50, y: 52 },
      { id: 'CM3', label: 'CM', x: 75, y: 55 },
      { id: 'LW', label: 'LW', x: 10, y: 25 },
      { id: 'LF', label: 'LF', x: 30, y: 22 },
      { id: 'CF', label: 'CF', x: 50, y: 18 },
      { id: 'RF', label: 'RF', x: 70, y: 22 },
      { id: 'RW', label: 'RW', x: 90, y: 25 },
    ]
  },
}

const FORMATION_LIST = Object.keys(FORMATIONS)

// Format date for display (e.g., "Sat 17th Jan")
const formatMatchDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayName = days[date.getDay()]
  const dayNum = date.getDate()
  const monthName = months[date.getMonth()]

  const getOrdinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd']
    const v = n % 100
    return n + (s[(v - 20) % 10] || s[v] || s[0])
  }

  return `${dayName} ${getOrdinal(dayNum)} ${monthName}`
}

// Format time to 12hr format
const formatTime = (timeString) => {
  if (!timeString) return ''
  const [hours, minutes] = timeString.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

// Top-down pitch component with theme colors
const Pitch = ({ children }) => {
  return (
    <div
      className="relative w-full mx-auto rounded overflow-hidden"
      style={{
        maxWidth: '700px',
        aspectRatio: '68 / 105',
        background: `
          repeating-linear-gradient(
            180deg,
            #2d6a30 0px,
            #2d6a30 40px,
            #358438 40px,
            #358438 80px
          )
        `,
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      }}
    >
      <PitchMarkings />
      <div className="absolute inset-0">
        {children}
      </div>
    </div>
  )
}

// Pitch markings as SVG overlay
const PitchMarkings = () => {
  const lineColor = 'rgba(255,255,255,0.5)'
  const lineWidth = 2

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 68 105"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect x="4" y="4" width="60" height="97" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <line x1="4" y1="52.5" x2="64" y2="52.5" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <circle cx="34" cy="52.5" r="9.15" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <circle cx="34" cy="52.5" r="0.8" fill={lineColor} />
      <rect x="13.5" y="4" width="41" height="16.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <rect x="24.5" y="4" width="19" height="5.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <circle cx="34" cy="15" r="0.5" fill={lineColor} />
      <path d="M 25.5 20.5 A 9.15 9.15 0 0 0 42.5 20.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <rect x="13.5" y="84.5" width="41" height="16.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <rect x="24.5" y="95.5" width="19" height="5.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <circle cx="34" cy="90" r="0.5" fill={lineColor} />
      <path d="M 25.5 84.5 A 9.15 9.15 0 0 1 42.5 84.5" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.4} />
      <path d="M 4 6 A 2 2 0 0 0 6 4" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
      <path d="M 62 4 A 2 2 0 0 0 64 6" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
      <path d="M 4 99 A 2 2 0 0 1 6 101" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
      <path d="M 62 101 A 2 2 0 0 1 64 99" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
      <rect x="29" y="0" width="10" height="4" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
      <rect x="29" y="101" width="10" height="4" fill="none" stroke={lineColor} strokeWidth={lineWidth * 0.3} />
    </svg>
  )
}

// Droppable Position on Pitch
const PitchPosition = ({ position, player, players, isOver }) => {
  const { setNodeRef } = useDroppable({
    id: `position-${position.id}`,
    data: { type: 'position', position: position.id, currentPlayer: player }
  })

  const playerData = player ? players.find(p => p.name === player) : null

  return (
    <div
      ref={setNodeRef}
      className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
    >
      <div className={`${isOver ? 'scale-110' : ''} transition-transform`}>
        {playerData ? (
          <DraggablePlayer player={playerData} isOnPitch={true} />
        ) : (
          <div
            className={`w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center transition-all ${
              isOver
                ? 'border-yellow-400 bg-yellow-400/40'
                : 'border-white/50 bg-white/10 hover:bg-white/20'
            }`}
          >
            <span className="text-xs font-bold text-white/80 drop-shadow">{position.label}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Draggable Player Component
const DraggablePlayer = ({ player, isOnPitch = false, isAvailable = true }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `player-${player.id}`,
    data: { player, isOnPitch },
    disabled: !isAvailable
  })

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : isAvailable ? 1 : 0.4,
    touchAction: 'none',
  }

  if (isOnPitch) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        className="cursor-grab active:cursor-grabbing flex flex-col items-center"
      >
        <div className="w-12 h-12 rounded-full shadow-lg flex items-center justify-center border-2 border-white font-bold text-white bg-teal">
          {player.number || '?'}
        </div>
        <div className="mt-1 px-2 py-0.5 rounded text-[10px] font-semibold text-white whitespace-nowrap bg-black/80">
          {player.name.split(' ')[0]}
        </div>
      </div>
    )
  }

  // Bench player card with availability styling
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isAvailable ? listeners : {})}
      {...(isAvailable ? attributes : {})}
      className={`rounded p-3 border border-border bg-card transition-all ${isAvailable ? 'cursor-grab active:cursor-grabbing hover:border-green' : 'cursor-not-allowed'}`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow ${isAvailable ? 'bg-teal' : 'bg-text-muted'}`}>
          {player.number || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm truncate ${isAvailable ? 'text-white' : 'text-white/50'}`}>{player.name}</p>
          <p className="text-xs text-text-muted">{player.position || 'No position'}</p>
        </div>
      </div>
    </div>
  )
}

// Droppable Sub Slot
const SubSlot = ({ index, player, players, isOver }) => {
  const { setNodeRef } = useDroppable({
    id: `sub-${index}`,
    data: { type: 'sub', index, currentPlayer: player }
  })

  const playerData = player ? players.find(p => p.name === player) : null

  return (
    <div
      ref={setNodeRef}
      className={`rounded p-2 min-h-[70px] flex items-center justify-center transition-all border bg-card ${
        isOver ? 'border-green bg-green/20' : 'border-white/10'
      }`}
    >
      {playerData ? (
        <DraggablePlayer player={playerData} isOnPitch={true} />
      ) : (
        <span className="text-xs text-text-muted">Sub {index + 1}</span>
      )}
    </div>
  )
}

// Bench Area with availability status
const BenchArea = ({ players, matchFormation, matchTeam, availability, isOver }) => {
  const { setNodeRef } = useDroppable({
    id: 'bench',
    data: { type: 'bench' }
  })

  const assignedPlayers = new Set()
  if (matchFormation) {
    Object.values(matchFormation.starters || {}).forEach(name => { if (name) assignedPlayers.add(name) })
    ;(matchFormation.subs || []).forEach(name => { if (name) assignedPlayers.add(name) })
  }

  // Get team players and split by availability
  const teamPlayers = players.filter(p => p.team === matchTeam && !assignedPlayers.has(p.name))
  const availablePlayers = teamPlayers.filter(p => availability[p.id] === 'available')
  const unavailablePlayers = teamPlayers.filter(p => availability[p.id] === 'unavailable')
  const pendingPlayers = teamPlayers.filter(p => !availability[p.id] || (availability[p.id] !== 'available' && availability[p.id] !== 'unavailable'))

  return (
    <div
      ref={setNodeRef}
      className={`rounded p-4 transition-all border bg-sidebar ${
        isOver ? 'border-accent bg-accent/10' : 'border-white/10'
      }`}
    >
      {/* Available Players */}
      <div className="mb-4">
        <h3 className="text-white font-semibold mb-3 text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          Available ({availablePlayers.length})
        </h3>
        {availablePlayers.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 max-h-[150px] overflow-y-auto">
            {availablePlayers.map(player => (
              <DraggablePlayer key={player.id} player={player} isAvailable={true} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-center py-2 text-text-muted">No available players</p>
        )}
      </div>

      {/* Pending Players */}
      {pendingPlayers.length > 0 && (
        <div className="mb-4">
          <h3 className="text-white/70 font-semibold mb-3 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            Pending Response ({pendingPlayers.length})
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 max-h-[100px] overflow-y-auto">
            {pendingPlayers.map(player => (
              <DraggablePlayer key={player.id} player={player} isAvailable={true} />
            ))}
          </div>
        </div>
      )}

      {/* Unavailable Players */}
      {unavailablePlayers.length > 0 && (
        <div>
          <h3 className="text-white/50 font-semibold mb-3 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Unavailable ({unavailablePlayers.length})
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 max-h-[100px] overflow-y-auto opacity-60">
            {unavailablePlayers.map(player => (
              <DraggablePlayer key={player.id} player={player} isAvailable={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Main Formation Component - Match Centric
const Formation3D = ({
  players,
  matches,
  teams,
  ownTeams,
  selectedMatchId,
  setSelectedMatchId,
  setMatchFormation,
  isAdmin = true
}) => {
  const [activeDragPlayer, setActiveDragPlayer] = useState(null)
  const [overDroppable, setOverDroppable] = useState(null)

  // Get upcoming matches for own teams
  const upcomingMatches = matches
    .filter(m => {
      const isOwnTeamMatch = ownTeams.some(t => t.name === m.homeTeam || t.name === m.awayTeam)
      const isUpcoming = new Date(m.date) >= new Date(new Date().setHours(0, 0, 0, 0))
      return isOwnTeamMatch && isUpcoming
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  // Auto-select first match if none selected
  useEffect(() => {
    if (!selectedMatchId && upcomingMatches.length > 0) {
      setSelectedMatchId(upcomingMatches[0].id)
    }
  }, [selectedMatchId, upcomingMatches, setSelectedMatchId])

  // Get selected match data
  const selectedMatch = matches.find(m => m.id === selectedMatchId)
  const matchFormation = selectedMatch?.formation || { system: '4-4-2', starters: {}, subs: [] }
  const matchAvailability = selectedMatch?.availability || {}

  // Determine which team we're building formation for (the own team in this match)
  const matchTeam = ownTeams.find(t => t.name === selectedMatch?.homeTeam)?.name
    || ownTeams.find(t => t.name === selectedMatch?.awayTeam)?.name
    || ''

  // Get current formation index
  const currentFormationIndex = FORMATION_LIST.indexOf(matchFormation.system)
  const validFormationIndex = currentFormationIndex >= 0 ? currentFormationIndex : 0
  const currentFormationKey = FORMATION_LIST[validFormationIndex]
  const currentFormation = FORMATIONS[currentFormationKey]

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  const cycleFormation = async (direction) => {
    if (!selectedMatch || !isAdmin) return

    const newIndex = (validFormationIndex + direction + FORMATION_LIST.length) % FORMATION_LIST.length
    const newFormationKey = FORMATION_LIST[newIndex]
    const newFormation = FORMATIONS[newFormationKey]

    // Transfer players to new formation positions
    const currentPlayers = []
    const oldPositions = FORMATIONS[currentFormationKey].positions
    oldPositions.forEach(pos => {
      if (matchFormation.starters[pos.id]) {
        currentPlayers.push(matchFormation.starters[pos.id])
      }
    })

    const newStarters = {}
    newFormation.positions.forEach((pos, idx) => {
      newStarters[pos.id] = currentPlayers[idx] || null
    })

    await setMatchFormation(selectedMatch.id, {
      system: newFormationKey,
      starters: newStarters,
      subs: matchFormation.subs || []
    })
  }

  const resetFormation = async () => {
    if (!selectedMatch || !isAdmin) return

    const newStarters = {}
    currentFormation.positions.forEach(pos => { newStarters[pos.id] = null })

    await setMatchFormation(selectedMatch.id, {
      system: matchFormation.system,
      starters: newStarters,
      subs: [null, null, null, null, null]
    })
  }

  const handleDragStart = (event) => {
    const playerData = event.active.data.current?.player
    if (playerData) setActiveDragPlayer(playerData)
  }

  const handleDragOver = (event) => {
    setOverDroppable(event.over?.id || null)
  }

  const handleDragEnd = async (event) => {
    const { active, over } = event
    setActiveDragPlayer(null)
    setOverDroppable(null)
    if (!over || !selectedMatch || !isAdmin) return

    const draggedPlayer = active.data.current?.player
    const dropData = over.data.current
    const dropType = dropData?.type
    if (!draggedPlayer || draggedPlayer.team !== matchTeam) return

    const newFormation = { ...matchFormation }
    newFormation.starters = { ...newFormation.starters }
    newFormation.subs = [...(newFormation.subs || [null, null, null, null, null])]

    // Ensure subs array has 5 slots
    while (newFormation.subs.length < 5) {
      newFormation.subs.push(null)
    }

    const findPlayerLocation = (playerName) => {
      for (const [pos, name] of Object.entries(newFormation.starters)) {
        if (name === playerName) return { type: 'position', id: pos }
      }
      const subIdx = newFormation.subs.indexOf(playerName)
      if (subIdx !== -1) return { type: 'sub', index: subIdx }
      return null
    }

    const currentLocation = findPlayerLocation(draggedPlayer.name)
    const targetPlayer = dropData?.currentPlayer

    if (dropType === 'position') {
      const targetPos = dropData.position
      if (targetPlayer && currentLocation) {
        if (currentLocation.type === 'position') newFormation.starters[currentLocation.id] = targetPlayer
        else if (currentLocation.type === 'sub') newFormation.subs[currentLocation.index] = targetPlayer
      } else if (currentLocation && !targetPlayer) {
        if (currentLocation.type === 'position') newFormation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') newFormation.subs[currentLocation.index] = null
      }
      newFormation.starters[targetPos] = draggedPlayer.name
    } else if (dropType === 'sub') {
      const targetIdx = dropData.index
      if (targetPlayer && currentLocation) {
        if (currentLocation.type === 'position') newFormation.starters[currentLocation.id] = targetPlayer
        else if (currentLocation.type === 'sub') newFormation.subs[currentLocation.index] = targetPlayer
      } else if (currentLocation && !targetPlayer) {
        if (currentLocation.type === 'position') newFormation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') newFormation.subs[currentLocation.index] = null
      }
      newFormation.subs[targetIdx] = draggedPlayer.name
    } else if (dropType === 'bench') {
      if (currentLocation) {
        if (currentLocation.type === 'position') newFormation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') newFormation.subs[currentLocation.index] = null
      }
    }

    await setMatchFormation(selectedMatch.id, newFormation)
  }

  // Calculate availability stats for selected match
  const teamPlayers = players.filter(p => p.team === matchTeam)
  const availableCount = teamPlayers.filter(p => matchAvailability[p.id] === 'available').length
  const unavailableCount = teamPlayers.filter(p => matchAvailability[p.id] === 'unavailable').length

  return (
    <div className="min-h-screen p-6 bg-bg">
      <div className="max-w-[1800px] mx-auto">
        {/* Match Selector */}
        <div className="rounded p-4 mb-6 border border-border bg-sidebar">
          <h2 className="text-white font-bold text-lg mb-3">Select Match</h2>
          {upcomingMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcomingMatches.map(match => {
                const isSelected = match.id === selectedMatchId
                const matchOwnTeam = ownTeams.find(t => t.name === match.homeTeam)?.name
                  || ownTeams.find(t => t.name === match.awayTeam)?.name
                const opponent = match.homeTeam === matchOwnTeam ? match.awayTeam : match.homeTeam

                return (
                  <button
                    key={match.id}
                    onClick={() => setSelectedMatchId(match.id)}
                    className={`p-4 rounded text-left transition-all border ${
                      isSelected ? 'border-green-500 bg-green/15' : 'border-transparent bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium px-2 py-1 rounded bg-green/20 text-green">
                        {formatMatchDate(match.date)}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-green" />
                      )}
                    </div>
                    <p className="text-white font-semibold text-sm">{matchOwnTeam} vs {opponent}</p>
                    <p className="text-xs mt-1 text-text-muted">
                      {match.venue} {match.time && `• ${formatTime(match.time)}`}
                    </p>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-6">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-text-secondary">
                No upcoming matches. Create matches in the Schedule page first.
              </p>
            </div>
          )}
        </div>

        {selectedMatch ? (
          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Available Players */}
              <div className="lg:col-span-1">
                <div className="rounded p-4 mb-4 border border-border bg-sidebar">
                  <h3 className="text-white font-semibold mb-2">Match Details</h3>
                  <p className="text-lg font-bold text-accent">
                    {selectedMatch.homeTeam} vs {selectedMatch.awayTeam}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {formatMatchDate(selectedMatch.date)} {selectedMatch.time && `• ${formatTime(selectedMatch.time)}`}
                  </p>
                  <div className="flex gap-4 mt-3">
                    <span className="text-sm text-green">Available: {availableCount}</span>
                    <span className="text-sm text-red-500">Unavailable: {unavailableCount}</span>
                  </div>
                </div>

                <BenchArea
                  players={players}
                  matchFormation={matchFormation}
                  matchTeam={matchTeam}
                  availability={matchAvailability}
                  isOver={overDroppable === 'bench'}
                />
              </div>

              {/* Center Column - Pitch */}
              <div className="lg:col-span-2 space-y-4">
                {/* Formation Selector */}
                <div className="flex items-center justify-between rounded p-4 border border-border bg-sidebar">
                  <button
                    onClick={() => cycleFormation(-1)}
                    disabled={!isAdmin}
                    className="p-2 rounded transition-colors hover:bg-white/10 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-6 h-6 text-white" />
                  </button>

                  <div className="text-center">
                    <p className="text-xs mb-1 text-text-muted">{currentFormation.category}</p>
                    <h2 className="text-3xl font-bold text-accent">{currentFormation.name}</h2>
                    <p className="text-sm text-text-secondary">Formation</p>
                  </div>

                  <button
                    onClick={() => cycleFormation(1)}
                    disabled={!isAdmin}
                    className="p-2 rounded transition-colors hover:bg-white/10 disabled:opacity-50"
                  >
                    <ChevronRight className="w-6 h-6 text-white" />
                  </button>
                </div>

                {/* Pitch */}
                <Pitch>
                  {currentFormation.positions.map(pos => (
                    <PitchPosition
                      key={pos.id}
                      position={pos}
                      player={matchFormation.starters[pos.id]}
                      players={players}
                      isOver={overDroppable === `position-${pos.id}`}
                    />
                  ))}
                </Pitch>

                {/* Subs & Actions */}
                <div className="rounded p-4 border border-border bg-sidebar">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">Substitutes</h3>
                    {isAdmin && (
                      <button
                        onClick={resetFormation}
                        className="flex items-center gap-2 px-3 py-1.5 text-white text-sm rounded transition-colors border border-white/20 hover:bg-white/10"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <SubSlot
                        key={idx}
                        index={idx}
                        player={matchFormation.subs?.[idx] || null}
                        players={players}
                        isOver={overDroppable === `sub-${idx}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Drag Overlay */}
            <DragOverlay>
              {activeDragPlayer && (
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center border-2 border-white font-bold text-white text-lg bg-green">
                    {activeDragPlayer.number || '?'}
                  </div>
                  <div className="mt-1 px-2 py-0.5 bg-black/80 rounded text-xs font-semibold text-white">
                    {activeDragPlayer.name.split(' ')[0]}
                  </div>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        ) : (
          <div className="rounded p-8 text-center bg-card">
            <p className="text-text-secondary">Select a match above to build the formation.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Formation3D
