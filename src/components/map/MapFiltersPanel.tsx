// ========================================
// MAP FILTERS PANEL COMPONENT
// Property search filters for map view
// ========================================

import { useState, useEffect } from 'react'

export interface MapFilters {
  listing_type?: 'sale' | 'let'
  min_price?: number
  max_price?: number
  bedrooms?: number
  bathrooms?: number
  property_type?: string
  property_style?: string
  is_featured?: boolean
  location?: string  // NEW: Location search (town, postcode, street)
}

interface MapFiltersPanelProps {
  filters: MapFilters
  onFiltersChange: (filters: MapFilters) => void
  propertyCount: number
  isLoading?: boolean
}

export function MapFiltersPanel({
  filters,
  onFiltersChange,
  propertyCount,
  isLoading = false
}: MapFiltersPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [localFilters, setLocalFilters] = useState<MapFilters>(filters)

  // Count active filters
  const activeFilterCount = Object.keys(localFilters).filter(key => {
    const value = localFilters[key as keyof MapFilters]
    return value !== undefined && value !== null && value !== ''
  }).length

  // Update local filters when prop changes
  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  // Clear price filters when listing type changes (sale vs rent have different price ranges)
  useEffect(() => {
    if (localFilters.listing_type) {
      setLocalFilters(prev => ({
        ...prev,
        min_price: undefined,
        max_price: undefined
      }))
    }
  }, [localFilters.listing_type])

  // Apply filters
  const handleApplyFilters = () => {
    onFiltersChange(localFilters)
  }

  // Clear all filters
  const handleClearFilters = () => {
    const clearedFilters: MapFilters = {}
    setLocalFilters(clearedFilters)
    onFiltersChange(clearedFilters)
  }

  // Update individual filter
  const updateFilter = (key: keyof MapFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
  }

  // Property types
  const propertyTypes = [
    { value: 'house', label: 'House' },
    { value: 'flat', label: 'Flat/Apartment' },
    { value: 'bungalow', label: 'Bungalow' },
    { value: 'cottage', label: 'Cottage' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'land', label: 'Land' },
  ]

  // Property styles
  const propertyStyles = [
    { value: 'detached', label: 'Detached' },
    { value: 'semi_detached', label: 'Semi-Detached' },
    { value: 'terraced', label: 'Terraced' },
    { value: 'mews', label: 'Mews' },
    { value: 'penthouse', label: 'Penthouse' },
  ]

  // Sale price options
  const salePrices = [
    { value: 100000, label: '£100,000' },
    { value: 150000, label: '£150,000' },
    { value: 200000, label: '£200,000' },
    { value: 250000, label: '£250,000' },
    { value: 300000, label: '£300,000' },
    { value: 400000, label: '£400,000' },
    { value: 500000, label: '£500,000' },
    { value: 600000, label: '£600,000' },
    { value: 750000, label: '£750,000' },
    { value: 1000000, label: '£1,000,000' },
    { value: 1500000, label: '£1,500,000' },
    { value: 2000000, label: '£2,000,000' },
    { value: 3000000, label: '£3,000,000' },
  ]

  // Rental price options (per calendar month)
  const rentalPrices = [
    { value: 500, label: '£500 pcm' },
    { value: 600, label: '£600 pcm' },
    { value: 750, label: '£750 pcm' },
    { value: 1000, label: '£1,000 pcm' },
    { value: 1250, label: '£1,250 pcm' },
    { value: 1500, label: '£1,500 pcm' },
    { value: 1750, label: '£1,750 pcm' },
    { value: 2000, label: '£2,000 pcm' },
    { value: 2500, label: '£2,500 pcm' },
    { value: 3000, label: '£3,000 pcm' },
    { value: 4000, label: '£4,000 pcm' },
    { value: 5000, label: '£5,000 pcm' },
  ]

  // Get appropriate price options based on listing type
  const priceOptions = localFilters.listing_type === 'let' ? rentalPrices : salePrices
  const priceLabel = localFilters.listing_type === 'let' ? 'Monthly Rent' : 'Price'

  return (
    <>
      {/* Filter Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="map-filters-toggle"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
        Filters
        {activeFilterCount > 0 && (
          <span className="map-filters-toggle__badge">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Filter Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setIsOpen(false)}
            className="map-filters-backdrop"
          />

          {/* Panel */}
          <div className="map-filters-panel">
            {/* Header */}
            <div className="map-filters-header">
              <div className="map-filters-header__top">
                <h2 className="map-filters-header__title">Filters</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="map-filters-header__close"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <p className="map-filters-header__count">
                {isLoading ? 'Loading...' : `${propertyCount} properties`}
              </p>
            </div>

            {/* Filters */}
            <div className="map-filters-body">

              {/* Listing Type */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Listing Type</label>
                <div className="map-filters-type-buttons">
                  {['sale', 'let'].map(type => (
                    <button
                      key={type}
                      onClick={() => updateFilter('listing_type', type === localFilters.listing_type ? undefined : type as 'sale' | 'let')}
                      className={`map-filters-type-btn ${localFilters.listing_type === type ? 'map-filters-type-btn--active' : ''}`}
                    >
                      {type === 'sale' ? 'For Sale' : 'To Let'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location Search */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Location</label>
                <div className="map-filters-location">
                  <input
                    type="text"
                    placeholder="Town, postcode, or street..."
                    value={localFilters.location || ''}
                    onChange={(e) => updateFilter('location', e.target.value || undefined)}
                    className="map-filters-location__input"
                  />
                  {/* Location Icon */}
                  <div className="map-filters-location__icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  {/* Clear Button */}
                  {localFilters.location && (
                    <button
                      onClick={() => updateFilter('location', undefined)}
                      className="map-filters-location__clear"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                    </button>
                  )}
                </div>
                <p className="map-filters-group__hint">
                  e.g., "Abergavenny", "NP7", "High Street"
                </p>
              </div>

              {/* Price Range */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">{priceLabel}</label>
                <div className="map-filters-price-grid">
                  <div>
                    <select
                      value={localFilters.min_price || ''}
                      onChange={(e) => updateFilter('min_price', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="map-filters-select"
                    >
                      <option value="">Min</option>
                      {priceOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <select
                      value={localFilters.max_price || ''}
                      onChange={(e) => updateFilter('max_price', e.target.value ? parseInt(e.target.value) : undefined)}
                      className="map-filters-select"
                    >
                      <option value="">Max</option>
                      {priceOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Bedrooms */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Bedrooms</label>
                <div className="map-filters-number-grid map-filters-number-grid--5">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      onClick={() => updateFilter('bedrooms', localFilters.bedrooms === num ? undefined : num)}
                      className={`map-filters-number-btn ${localFilters.bedrooms === num ? 'map-filters-number-btn--active' : ''}`}
                    >
                      {num}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Bathrooms */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Bathrooms</label>
                <div className="map-filters-number-grid map-filters-number-grid--4">
                  {[1, 2, 3, 4].map(num => (
                    <button
                      key={num}
                      onClick={() => updateFilter('bathrooms', localFilters.bathrooms === num ? undefined : num)}
                      className={`map-filters-number-btn ${localFilters.bathrooms === num ? 'map-filters-number-btn--active' : ''}`}
                    >
                      {num}+
                    </button>
                  ))}
                </div>
              </div>

              {/* Property Type */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Property Type</label>
                <select
                  value={localFilters.property_type || ''}
                  onChange={(e) => updateFilter('property_type', e.target.value || undefined)}
                  className="map-filters-select"
                >
                  <option value="">Any Type</option>
                  {propertyTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Style */}
              <div className="map-filters-group">
                <label className="map-filters-group__label">Property Style</label>
                <select
                  value={localFilters.property_style || ''}
                  onChange={(e) => updateFilter('property_style', e.target.value || undefined)}
                  className="map-filters-select"
                >
                  <option value="">Any Style</option>
                  {propertyStyles.map(style => (
                    <option key={style.value} value={style.value}>
                      {style.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured Only */}
              <div className="map-filters-group">
                <label className="map-filters-checkbox">
                  <input
                    type="checkbox"
                    checked={localFilters.is_featured || false}
                    onChange={(e) => updateFilter('is_featured', e.target.checked || undefined)}
                  />
                  <span>Featured properties only</span>
                </label>
              </div>

            </div>

            {/* Footer Actions */}
            <div className="map-filters-footer">
              <button
                onClick={handleClearFilters}
                disabled={activeFilterCount === 0}
                className="map-filters-btn map-filters-btn--clear"
              >
                Clear All
              </button>
              <button
                onClick={() => {
                  handleApplyFilters()
                  setIsOpen(false)
                }}
                className="map-filters-btn map-filters-btn--apply"
              >
                Show Results
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}
