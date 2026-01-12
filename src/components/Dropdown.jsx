import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check } from 'lucide-react'

/**
 * Custom dropdown component styled like Tailwind Plus
 */
const Dropdown = ({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex w-full items-center justify-between gap-x-2 rounded-md px-3 py-2 text-sm font-semibold text-text bg-white/10 hover:bg-white/20 ring-1 ring-inset ring-white/5 transition-colors"
      >
        <span className="truncate">
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-56 right-0 origin-top-right rounded-md py-1 shadow-lg bg-bg ring-1 ring-border">
          {options.map((option) => {
            const isSelected = option.value === value

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-sm text-left transition-colors hover:bg-white/5 hover:text-text ${
                  isSelected ? 'bg-white/10 text-text' : 'text-text-secondary'
                }`}
              >
                <div className="flex items-center gap-3">
                  {option.logo && (
                    <img
                      src={option.logo}
                      alt=""
                      className="w-5 h-5 object-contain rounded"
                    />
                  )}
                  <span>{option.label}</span>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 text-green" />
                )}
              </button>
            )
          })}

          {options.length === 0 && (
            <div className="px-4 py-2 text-sm text-text-muted">
              No options available
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Dropdown
