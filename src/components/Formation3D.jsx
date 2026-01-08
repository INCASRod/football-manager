import { useState } from 'react'
import { DndContext, DragOverlay, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { ChevronLeft, ChevronRight, RotateCcw, Check } from 'lucide-react'
import theme from '../theme'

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
const DraggablePlayer = ({ player, isOnPitch = false }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `player-${player.id}`,
    data: { player, isOnPitch }
  })

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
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
        <div
          className="w-12 h-12 rounded-full shadow-lg flex items-center justify-center border-2 border-white font-bold text-white"
          style={{ backgroundColor: theme.colors.teal }}
        >
          {player.number || '?'}
        </div>
        <div
          className="mt-1 px-2 py-0.5 rounded text-[10px] font-semibold text-white whitespace-nowrap"
          style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
        >
          {player.name.split(' ')[0]}
        </div>
      </div>
    )
  }

  // Bench player card
  return (
    <div
      ref={setNodeRef}
      style={{ ...style, backgroundColor: theme.colors.cardBg, borderColor: theme.colors.border }}
      {...listeners}
      {...attributes}
      className="rounded p-3 border cursor-grab active:cursor-grabbing transition-all hover:border-[#7FFA03]"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow"
          style={{ backgroundColor: theme.colors.teal }}
        >
          {player.number || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm truncate">{player.name}</p>
          <p className="text-xs" style={{ color: theme.colors.textMuted }}>{player.team}</p>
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
      className={`rounded p-2 min-h-[70px] flex items-center justify-center transition-all border ${
        isOver ? 'border-[#7FFA03] bg-[#7FFA03]/20' : 'border-white/10'
      }`}
      style={{ backgroundColor: theme.colors.cardBg }}
    >
      {playerData ? (
        <DraggablePlayer player={playerData} isOnPitch={true} />
      ) : (
        <span style={{ color: theme.colors.textMuted }} className="text-xs">Sub {index + 1}</span>
      )}
    </div>
  )
}

// Bench Area
const BenchArea = ({ players, formations, team, isOver }) => {
  const { setNodeRef } = useDroppable({
    id: 'bench',
    data: { type: 'bench' }
  })

  const assignedPlayers = new Set()
  const formation = formations[team]
  if (formation) {
    Object.values(formation.starters).forEach(name => { if (name) assignedPlayers.add(name) })
    formation.subs.forEach(name => { if (name) assignedPlayers.add(name) })
  }

  const availablePlayers = players.filter(p => p.team === team && !assignedPlayers.has(p.name))

  return (
    <div
      ref={setNodeRef}
      className={`rounded p-4 transition-all border ${
        isOver ? 'border-[#FFC81B] bg-[#FFC81B]/10' : 'border-white/10'
      }`}
      style={{ backgroundColor: theme.colors.sidebar }}
    >
      <h3 className="text-white font-semibold mb-3 text-sm">
        Available Players ({availablePlayers.length})
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 max-h-[180px] overflow-y-auto">
        {availablePlayers.map(player => (
          <DraggablePlayer key={player.id} player={player} />
        ))}
      </div>
      {availablePlayers.length === 0 && (
        <p style={{ color: theme.colors.textMuted }} className="text-sm text-center py-4">
          Drag players here to remove from pitch
        </p>
      )}
    </div>
  )
}

// Main Formation Component
const Formation3D = ({ players, team, formations, setFormations, isAdmin = true, onConfirm }) => {
  const [currentFormationIndex, setCurrentFormationIndex] = useState(0)
  const [activeDragPlayer, setActiveDragPlayer] = useState(null)
  const [overDroppable, setOverDroppable] = useState(null)

  const currentFormationKey = FORMATION_LIST[currentFormationIndex]
  const currentFormation = FORMATIONS[currentFormationKey]
  const teamFormation = formations[team]

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  const cycleFormation = (direction) => {
    const newIndex = (currentFormationIndex + direction + FORMATION_LIST.length) % FORMATION_LIST.length
    const newFormationKey = FORMATION_LIST[newIndex]
    const newFormation = FORMATIONS[newFormationKey]

    const currentPlayers = []
    const oldPositions = FORMATIONS[currentFormationKey].positions
    oldPositions.forEach(pos => {
      if (teamFormation.starters[pos.id]) {
        currentPlayers.push(teamFormation.starters[pos.id])
      }
    })

    const newStarters = {}
    newFormation.positions.forEach((pos, idx) => {
      newStarters[pos.id] = currentPlayers[idx] || null
    })

    setFormations({
      ...formations,
      [team]: { ...teamFormation, system: newFormationKey, starters: newStarters }
    })
    setCurrentFormationIndex(newIndex)
  }

  const resetFormation = () => {
    const newStarters = {}
    currentFormation.positions.forEach(pos => { newStarters[pos.id] = null })
    setFormations({
      ...formations,
      [team]: { ...teamFormation, starters: newStarters, subs: [null, null, null, null, null] }
    })
  }

  const handleDragStart = (event) => {
    const playerData = event.active.data.current?.player
    if (playerData) setActiveDragPlayer(playerData)
  }

  const handleDragOver = (event) => {
    setOverDroppable(event.over?.id || null)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveDragPlayer(null)
    setOverDroppable(null)
    if (!over) return

    const draggedPlayer = active.data.current?.player
    const dropData = over.data.current
    const dropType = dropData?.type
    if (!draggedPlayer || draggedPlayer.team !== team) return

    const newFormations = { ...formations }
    const formation = newFormations[team]

    // Ensure subs array exists and has 5 slots
    if (!formation.subs || formation.subs.length < 5) {
      formation.subs = [
        formation.subs?.[0] || null,
        formation.subs?.[1] || null,
        formation.subs?.[2] || null,
        formation.subs?.[3] || null,
        formation.subs?.[4] || null
      ]
    }

    const findPlayerLocation = (playerName) => {
      for (const [pos, name] of Object.entries(formation.starters || {})) {
        if (name === playerName) return { type: 'position', id: pos }
      }
      const subIdx = (formation.subs || []).indexOf(playerName)
      if (subIdx !== -1) return { type: 'sub', index: subIdx }
      return null
    }

    const currentLocation = findPlayerLocation(draggedPlayer.name)
    const targetPlayer = dropData?.currentPlayer

    if (dropType === 'position') {
      const targetPos = dropData.position
      if (targetPlayer && currentLocation) {
        if (currentLocation.type === 'position') formation.starters[currentLocation.id] = targetPlayer
        else if (currentLocation.type === 'sub') formation.subs[currentLocation.index] = targetPlayer
      } else if (currentLocation && !targetPlayer) {
        if (currentLocation.type === 'position') formation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') formation.subs[currentLocation.index] = null
      }
      formation.starters[targetPos] = draggedPlayer.name
    } else if (dropType === 'sub') {
      const targetIdx = dropData.index
      if (targetPlayer && currentLocation) {
        if (currentLocation.type === 'position') formation.starters[currentLocation.id] = targetPlayer
        else if (currentLocation.type === 'sub') formation.subs[currentLocation.index] = targetPlayer
      } else if (currentLocation && !targetPlayer) {
        if (currentLocation.type === 'position') formation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') formation.subs[currentLocation.index] = null
      }
      formation.subs[targetIdx] = draggedPlayer.name
    } else if (dropType === 'bench') {
      if (currentLocation) {
        if (currentLocation.type === 'position') formation.starters[currentLocation.id] = null
        else if (currentLocation.type === 'sub') formation.subs[currentLocation.index] = null
      }
    }
    setFormations(newFormations)
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <div className="space-y-4">
        {/* Formation Selector */}
        <div
          className="flex items-center justify-between rounded p-4 border"
          style={{ backgroundColor: theme.colors.sidebar, borderColor: theme.colors.border }}
        >
          <button
            onClick={() => cycleFormation(-1)}
            className="p-2 rounded transition-colors hover:bg-white/10"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          <div className="text-center">
            <p className="text-xs mb-1" style={{ color: theme.colors.textMuted }}>
              {currentFormation.category}
            </p>
            <h2 className="text-3xl font-bold" style={{ color: theme.colors.yellow }}>
              {currentFormation.name}
            </h2>
            <p style={{ color: theme.colors.textSecondary }} className="text-sm">Formation</p>
          </div>

          <button
            onClick={() => cycleFormation(1)}
            className="p-2 rounded transition-colors hover:bg-white/10"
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
              player={teamFormation.starters[pos.id]}
              players={players}
              isOver={overDroppable === `position-${pos.id}`}
            />
          ))}
        </Pitch>

        {/* Subs & Actions */}
        <div
          className="rounded p-4 border"
          style={{ backgroundColor: theme.colors.sidebar, borderColor: theme.colors.border }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold">Substitutes</h3>
            <div className="flex gap-2">
              <button
                onClick={resetFormation}
                className="flex items-center gap-2 px-3 py-1.5 text-white text-sm rounded transition-colors border border-white/20 hover:bg-white/10"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              {isAdmin && onConfirm && (
                <button
                  onClick={onConfirm}
                  className="flex items-center gap-2 px-4 py-1.5 text-black text-sm rounded font-semibold transition-colors"
                  style={{ backgroundColor: theme.colors.green }}
                >
                  <Check className="w-4 h-4" />
                  Confirm
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4].map((idx) => (
              <SubSlot key={idx} index={idx} player={teamFormation.subs?.[idx] || null} players={players} isOver={overDroppable === `sub-${idx}`} />
            ))}
          </div>
        </div>

        {/* Available Players */}
        <BenchArea players={players} formations={formations} team={team} isOver={overDroppable === 'bench'} />
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {activeDragPlayer && (
          <div className="flex flex-col items-center">
            <div
              className="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center border-2 border-white font-bold text-white text-lg"
              style={{ backgroundColor: theme.colors.green }}
            >
              {activeDragPlayer.number || '?'}
            </div>
            <div className="mt-1 px-2 py-0.5 bg-black/80 rounded text-xs font-semibold text-white">
              {activeDragPlayer.name.split(' ')[0]}
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

export default Formation3D
