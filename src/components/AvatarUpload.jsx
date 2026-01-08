import { useState, useRef } from 'react'
import { Camera, X, Loader2 } from 'lucide-react'
import { theme } from '../theme'
import { storageService } from '../services/storageService'

/**
 * Avatar upload component with preview
 * Used in player registration and edit forms
 */
const AvatarUpload = ({
  currentAvatarUrl,
  onAvatarChange,
  playerName = '',
  size = 'md'
}) => {
  const [preview, setPreview] = useState(currentAvatarUrl)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-24 h-24'
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)

    // Validate file
    const validation = storageService.validateImageFile(file)
    if (!validation.valid) {
      setError(validation.error)
      return
    }

    // Create local preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target.result)
    }
    reader.readAsDataURL(file)

    // Pass file to parent for upload on form submit
    onAvatarChange(file)
  }

  const handleRemove = () => {
    setPreview(null)
    onAvatarChange(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  // Get initials for fallback display
  const getInitials = () => {
    if (!playerName) return '?'
    return playerName
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Avatar Display */}
      <div className="relative">
        <button
          type="button"
          onClick={handleClick}
          className={`${sizeClasses[size]} rounded-full overflow-hidden border-2 transition-all hover:border-opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2`}
          style={{
            borderColor: theme.colors.yellow,
            backgroundColor: theme.colors.cardBg,
            borderOpacity: preview ? 1 : 0.5
          }}
          disabled={uploading}
        >
          {uploading ? (
            <div className="w-full h-full flex items-center justify-center">
              <Loader2
                className={`${iconSizes[size]} animate-spin`}
                style={{ color: theme.colors.yellow }}
              />
            </div>
          ) : preview ? (
            <img
              src={preview}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center">
              {playerName ? (
                <span
                  className="text-lg font-bold"
                  style={{ color: theme.colors.textSecondary }}
                >
                  {getInitials()}
                </span>
              ) : (
                <Camera
                  className={iconSizes[size]}
                  style={{ color: theme.colors.textMuted }}
                />
              )}
            </div>
          )}
        </button>

        {/* Remove button */}
        {preview && !uploading && (
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-1 -right-1 p-1 rounded-full transition-colors"
            style={{
              backgroundColor: theme.colors.unavailable,
              color: theme.colors.white
            }}
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Label */}
      <button
        type="button"
        onClick={handleClick}
        className="text-xs transition-colors hover:underline"
        style={{ color: theme.colors.textSecondary }}
        disabled={uploading}
      >
        {preview ? 'Change photo' : 'Add photo'}
      </button>

      {/* Error message */}
      {error && (
        <p
          className="text-xs text-center"
          style={{ color: theme.colors.unavailable }}
        >
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Standalone avatar display (read-only)
 */
export const Avatar = ({ url, name, size = 'md', teamColor }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg'
  }

  const getInitials = () => {
    if (!name) return '?'
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full overflow-hidden flex items-center justify-center font-bold flex-shrink-0`}
      style={{
        backgroundColor: teamColor || theme.colors.cardBg,
        border: `2px solid ${teamColor || theme.colors.border}`
      }}
    >
      {url ? (
        <img
          src={url}
          alt={name}
          className="w-full h-full object-cover"
        />
      ) : (
        <span style={{ color: theme.colors.white }}>
          {getInitials()}
        </span>
      )}
    </div>
  )
}

export default AvatarUpload
