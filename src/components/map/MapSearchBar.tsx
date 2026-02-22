// ========================================
// MAP SEARCH BAR COMPONENT
// Location search with geocoding and autocomplete
// ========================================

import { useState, useRef, useEffect } from 'react'

interface SearchResult {
  display_name: string
  lat: string
  lon: string
  place_id: string
  type: string
  boundingbox?: [string, string, string, string] // [south, north, west, east]
}

interface MapSearchBarProps {
  onLocationSelect: (lat: number, lng: number, zoom?: number, bounds?: { south: number, north: number, west: number, east: number }) => void
  placeholder?: string
  className?: string
}

export function MapSearchBar({
  onLocationSelect,
  placeholder = 'Search location...',
  className = ''
}: MapSearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchTimeout = useRef<NodeJS.Timeout>()
  const searchRef = useRef<HTMLDivElement>(null)

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Search for locations using Nominatim
  const searchLocation = async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([])
      return
    }

    setIsSearching(true)

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(searchQuery)}&` +
        `format=json&` +
        `limit=5&` +
        `countrycodes=gb&` + // UK only
        `addressdetails=1`,
        {
          headers: {
            'User-Agent': 'StratosReachAI/1.0'
          }
        }
      )

      if (!response.ok) throw new Error('Search failed')

      const data: SearchResult[] = await response.json()
      setResults(data)
      setShowResults(true)
    } catch (error) {
      console.error('Location search error:', error)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  // Debounced search
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    setSelectedIndex(-1)

    // Clear existing timeout
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current)
    }

    // Set new timeout
    if (value.length >= 3) {
      searchTimeout.current = setTimeout(() => {
        searchLocation(value)
      }, 300)
    } else {
      setResults([])
      setShowResults(false)
    }
  }

  // Handle location selection
  const handleSelectLocation = (result: SearchResult) => {
    const lat = parseFloat(result.lat)
    const lng = parseFloat(result.lon)

    // Determine zoom level based on result type
    let zoom = 13
    if (result.type === 'city' || result.type === 'town') zoom = 12
    if (result.type === 'village' || result.type === 'hamlet') zoom = 14
    if (result.type === 'postcode' || result.type === 'road') zoom = 15
    if (result.type === 'house' || result.type === 'building') zoom = 17

    // Calculate bounds if available
    let bounds: { south: number, north: number, west: number, east: number } | undefined
    if (result.boundingbox) {
      const [south, north, west, east] = result.boundingbox.map(parseFloat)
      bounds = { south, north, west, east }
    }

    setQuery(result.display_name)
    setShowResults(false)
    onLocationSelect(lat, lng, zoom, bounds)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || results.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault()
      handleSelectLocation(results[selectedIndex])
    } else if (e.key === 'Escape') {
      setShowResults(false)
    }
  }

  // Get icon for result type
  const getResultIcon = (type: string) => {
    if (type === 'city' || type === 'town') return '🏙️'
    if (type === 'village' || type === 'hamlet') return '🏘️'
    if (type === 'postcode') return '📮'
    if (type === 'road' || type === 'street') return '🛣️'
    if (type === 'house' || type === 'building') return '🏠'
    return '📍'
  }

  return (
    <div
      ref={searchRef}
      className={`map-search-bar ${className}`}
    >
      {/* Search Input */}
      <div className="map-search-bar__input-wrapper">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          className="map-search-bar__input"
        />

        {/* Search Icon / Loading Spinner */}
        <div className="map-search-bar__icon">
          {isSearching ? (
            <div className="map-search-bar__spinner" />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          )}
        </div>
      </div>

      {/* Results Dropdown */}
      {showResults && results.length > 0 && (
        <div className="map-search-bar__results">
          {results.map((result, index) => (
            <button
              key={result.place_id}
              onClick={() => handleSelectLocation(result)}
              className={`map-search-bar__result ${selectedIndex === index ? 'map-search-bar__result--selected' : ''}`}
            >
              <div className="map-search-bar__result-content">
                <span className="map-search-bar__result-icon">
                  {getResultIcon(result.type)}
                </span>
                <div className="map-search-bar__result-text">
                  <div className="map-search-bar__result-title">
                    {result.display_name.split(',')[0]}
                  </div>
                  <div className="map-search-bar__result-subtitle">
                    {result.display_name.split(',').slice(1).join(',').trim()}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {showResults && query.length >= 3 && results.length === 0 && !isSearching && (
        <div className="map-search-bar__no-results">
          No locations found for "{query}"
        </div>
      )}
    </div>
  )
}
