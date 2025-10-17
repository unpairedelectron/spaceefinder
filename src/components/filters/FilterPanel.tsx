/**
 * FilterPanel Component
 * Comprehensive filter interface for Spaces
 */

'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  SlidersHorizontal,
  Star,
  X,
  ChevronDown,
  ChevronUp,
  Wifi,
  Accessibility,
  Heart,
  Shield,
  Clock,
  DollarSign,
  Filter,
} from 'lucide-react';
import { SpaceFilters, DEFAULT_FILTER_PRESETS } from '@/types/filters';

interface FilterPanelProps {
  filters: SpaceFilters;
  onFilterChange: (filters: SpaceFilters) => void;
  resultCount: number;
  isLoading?: boolean;
  onRequestLocation?: () => void;
  isLocationAvailable?: boolean;
}

export function FilterPanel({
  filters,
  onFilterChange,
  resultCount,
  isLoading = false,
  onRequestLocation,
  isLocationAvailable = false,
}: FilterPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['location', 'category'])
  );
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const isSectionExpanded = (section: string) => expandedSections.has(section);

  // Count active filters
  const activeFilterCount = React.useMemo(() => {
    let count = 0;
    if (filters.location.distanceRadius) count++;
    if (filters.location.city) count++;
    if (filters.category.category && filters.category.category !== 'all') count++;
    if (filters.quality.minRating && filters.quality.minRating > 0) count++;
    if (filters.price.priceRange && filters.price.priceRange.length > 0) count++;
    
    // Count accessibility filters
    Object.values(filters.accessibility).forEach((v) => v && count++);
    Object.values(filters.inclusivity).forEach((v) => v && count++);
    Object.values(filters.amenities).forEach((v) => v && count++);
    
    return count;
  }, [filters]);

  const clearAllFilters = () => {
    onFilterChange({
      location: {},
      category: {},
      accessibility: {},
      inclusivity: {},
      amenities: {},
      quality: {},
      availability: {},
      price: {},
    });
  };

  const applyPreset = (presetFilters: Partial<SpaceFilters>) => {
    onFilterChange({
      ...filters,
      ...presetFilters,
    });
  };

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowMobileFilters(true)}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Filter className="w-5 h-5" />
          {activeFilterCount > 0 && (
            <span className="bg-white text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      <div
        className={`
          fixed lg:sticky top-0 left-0 w-full lg:w-80 h-screen bg-white shadow-lg z-50 
          transform transition-transform duration-300 overflow-y-auto
          ${showMobileFilters ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-700" />
              <h2 className="text-base font-semibold text-gray-900">Filters</h2>
              {activeFilterCount > 0 && (
                <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full text-xs font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowMobileFilters(false)}
              className="lg:hidden text-gray-900 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Result Count */}
          <div className="text-xs text-gray-700">
            {isLoading ? (
              <span className="flex items-center gap-1.5">
                <span className="animate-spin text-sm">⏳</span>
                Loading...
              </span>
            ) : (
              <span>
                <strong className="text-gray-900">{resultCount.toLocaleString()}</strong> space
                {resultCount !== 1 ? 's' : ''} found
              </span>
            )}
          </div>

          {/* Clear All Button */}
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="mt-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Filter Presets */}
        <div className="px-4 py-2.5 border-b border-gray-200">
          <h3 className="text-xs font-semibold text-gray-900 mb-2">Quick Filters</h3>
          <div className="grid grid-cols-2 gap-1.5">
            {DEFAULT_FILTER_PRESETS.slice(0, 4).map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset.filters)}
                className="flex items-center gap-1.5 px-2 py-1.5 border border-gray-200 rounded-md hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
              >
                <span className="text-lg">{preset.icon}</span>
                <span className="text-xs font-medium text-gray-900 leading-tight">
                  {preset.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Sections */}
        <div className="divide-y divide-gray-200">
          <LocationFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('location')}
            onToggle={() => toggleSection('location')}
            onRequestLocation={onRequestLocation}
            isLocationAvailable={isLocationAvailable}
          />

          <CategoryFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('category')}
            onToggle={() => toggleSection('category')}
          />

          <AccessibilityFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('accessibility')}
            onToggle={() => toggleSection('accessibility')}
          />

          <InclusivityFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('inclusivity')}
            onToggle={() => toggleSection('inclusivity')}
          />

          <AmenitiesFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('amenities')}
            onToggle={() => toggleSection('amenities')}
          />

          <RatingFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('rating')}
            onToggle={() => toggleSection('rating')}
          />

          <PriceFilters
            filters={filters}
            onFilterChange={onFilterChange}
            isExpanded={isSectionExpanded('price')}
            onToggle={() => toggleSection('price')}
          />
        </div>

        {/* Apply Button (Mobile) */}
        <div className="lg:hidden sticky bottom-0 bg-white border-t border-gray-200 p-4">
          <button
            onClick={() => setShowMobileFilters(false)}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Show {resultCount.toLocaleString()} results
          </button>
        </div>
      </div>

      {/* Overlay (Mobile) */}
      {showMobileFilters && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setShowMobileFilters(false)}
        />
      )}
    </>
  );
}

// ==================== Filter Section Components ====================

interface FilterSectionProps {
  title: string;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  count?: number;
}

function FilterSection({
  title,
  icon,
  isExpanded,
  onToggle,
  children,
  count,
}: FilterSectionProps) {
  return (
    <div className="border-b border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-semibold text-gray-900 text-sm">{title}</span>
          {count !== undefined && count > 0 && (
            <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full text-xs font-semibold">
              {count}
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-gray-900" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-900" />
        )}
      </button>
      {isExpanded && <div className="px-4 pb-3 pt-1">{children}</div>}
    </div>
  );
}

// Location Filters Component
function LocationFilters({
  filters,
  onFilterChange,
  isExpanded,
  onToggle,
  onRequestLocation,
  isLocationAvailable,
}: any) {
  const activeCount = [
    filters.location.distanceRadius,
    filters.location.city,
    filters.location.area,
  ].filter(Boolean).length;

  return (
    <FilterSection
      title="Location"
      icon={<MapPin className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-3">
        {/* Use My Location Button */}
        <button
          onClick={onRequestLocation}
          disabled={isLocationAvailable}
          className={`
            w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md border transition-colors text-xs font-medium
            ${
              isLocationAvailable
                ? 'border-green-400 bg-green-50 text-green-700'
                : 'border-blue-400 bg-blue-50 text-blue-700 hover:bg-blue-100'
            }
          `}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>
            {isLocationAvailable ? 'Location Active' : 'Use My Location'}
          </span>
        </button>

        {/* Distance Radius */}
        {isLocationAvailable && (
          <div>
            <label className="block text-xs font-medium text-gray-900 mb-1.5">
              Distance Radius
            </label>
            <select
              value={filters.location.distanceRadius || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  location: {
                    ...filters.location,
                    distanceRadius: e.target.value ? Number(e.target.value) : undefined,
                  },
                })
              }
              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs"
            >
              <option value="">Any distance</option>
              <option value="1">Within 1 km</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
              <option value="50">Within 50 km</option>
            </select>
          </div>
        )}

        {/* City Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-900 mb-1.5">City</label>
          <select
            value={filters.location.city || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                location: {
                  ...filters.location,
                  city: e.target.value || undefined,
                },
              })
            }
            className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs"
          >
            <option value="">All cities</option>
            <option value="mumbai">Mumbai</option>
            <option value="pune">Pune</option>
            <option value="delhi">Delhi</option>
            <option value="bangalore">Bangalore</option>
            <option value="chennai">Chennai</option>
          </select>
        </div>
      </div>
    </FilterSection>
  );
}

// Continue in next file due to length...

// Category Filters Component
function CategoryFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const categories = [
    { value: 'all', label: 'All Categories', icon: '🏢' },
    { value: 'cafe', label: 'Cafes', icon: '☕' },
    { value: 'restaurant', label: 'Restaurants', icon: '🍽️' },
    { value: 'park', label: 'Parks', icon: '🌳' },
    { value: 'library', label: 'Libraries', icon: '📚' },
    { value: 'wellness', label: 'Wellness Centers', icon: '🧘' },
    { value: 'gym', label: 'Gyms', icon: '💪' },
    { value: 'coworking', label: 'Coworking Spaces', icon: '💼' },
  ];

  const activeCount = filters.category.category && filters.category.category !== 'all' ? 1 : 0;

  return (
    <FilterSection
      title="Category"
      icon={<SlidersHorizontal className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="grid grid-cols-2 gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() =>
              onFilterChange({
                ...filters,
                category: {
                  ...filters.category,
                  category: cat.value === 'all' ? undefined : cat.value,
                },
              })
            }
            className={`
              flex items-center gap-1.5 px-2 py-1.5 rounded-md border transition-colors text-left
              ${
                (filters.category.category || 'all') === cat.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-900'
              }
            `}
          >
            <span className="text-base">{cat.icon}</span>
            <span className="text-xs font-medium">{cat.label}</span>
          </button>
        ))}
      </div>
    </FilterSection>
  );
}

// Accessibility Filters Component
function AccessibilityFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const accessibilityOptions = [
    { key: 'wheelchairAccessibleEntrance', label: 'Wheelchair Entrance', icon: '♿' },
    { key: 'wheelchairAccessibleRestroom', label: 'Wheelchair Restroom', icon: '🚻' },
    { key: 'quietEnvironment', label: 'Quiet Environment', icon: '🤫' },
    { key: 'goodLighting', label: 'Good Lighting', icon: '💡' },
    { key: 'seatingAvailable', label: 'Seating Available', icon: '🪑' },
    { key: 'elevatorAccess', label: 'Elevator Access', icon: '🛗' },
    { key: 'rampAvailability', label: 'Ramp Available', icon: '♿' },
    { key: 'spaciousLayout', label: 'Spacious Layout', icon: '📏' },
  ];

  const activeCount = Object.values(filters.accessibility).filter(Boolean).length;

  const toggleAccessibility = (key: string) => {
    onFilterChange({
      ...filters,
      accessibility: {
        ...filters.accessibility,
        [key]: !filters.accessibility[key],
      },
    });
  };

  return (
    <FilterSection
      title="Accessibility"
      icon={<Accessibility className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-1">
        {accessibilityOptions.map((option) => (
          <label
            key={option.key}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={!!filters.accessibility[option.key]}
              onChange={() => toggleAccessibility(option.key)}
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <span className="text-base">{option.icon}</span>
            <span className="text-xs text-gray-900 font-medium">{option.label}</span>
          </label>
        ))}
      </div>
    </FilterSection>
  );
}

// Inclusivity Filters Component
function InclusivityFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const inclusivityOptions = [
    { key: 'lgbtqFriendly', label: 'LGBTQ+ Friendly', icon: '🏳️‍🌈' },
    { key: 'genderNeutralRestrooms', label: 'Gender Neutral Restrooms', icon: '🚻' },
    { key: 'familyFriendly', label: 'Family Friendly', icon: '👨‍👩‍👧‍👦' },
    { key: 'culturallySensitiveStaff', label: 'Culturally Sensitive', icon: '🌍' },
    { key: 'multilingualSupport', label: 'Multilingual Support', icon: '💬' },
    { key: 'wellLit', label: 'Well Lit & Safe', icon: '💡' },
    { key: 'staffInclusivityTraining', label: 'Trained Staff', icon: '👥' },
  ];

  const activeCount = Object.values(filters.inclusivity).filter(Boolean).length;

  const toggleInclusivity = (key: string) => {
    onFilterChange({
      ...filters,
      inclusivity: {
        ...filters.inclusivity,
        [key]: !filters.inclusivity[key],
      },
    });
  };

  return (
    <FilterSection
      title="Inclusivity & Safety"
      icon={<Heart className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-2">
        {inclusivityOptions.map((option) => (
          <label
            key={option.key}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={!!filters.inclusivity[option.key]}
              onChange={() => toggleInclusivity(option.key)}
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <span className="text-base">{option.icon}</span>
            <span className="text-xs text-gray-900 font-medium">{option.label}</span>
          </label>
        ))}
      </div>
    </FilterSection>
  );
}

// Amenities Filters Component
function AmenitiesFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const amenitiesOptions = [
    { key: 'wifiAvailable', label: 'WiFi Available', icon: '📶' },
    { key: 'powerOutlets', label: 'Power Outlets', icon: '🔌' },
    { key: 'airConditioning', label: 'Air Conditioning', icon: '❄️' },
    { key: 'cleanRestrooms', label: 'Clean Restrooms', icon: '🚻' },
    { key: 'drinkingWater', label: 'Drinking Water', icon: '💧' },
    { key: 'contactlessPayments', label: 'Contactless Payments', icon: '💳' },
    { key: 'onlineBooking', label: 'Online Booking', icon: '📱' },
  ];

  const activeCount = Object.values(filters.amenities).filter(Boolean).length;

  const toggleAmenity = (key: string) => {
    onFilterChange({
      ...filters,
      amenities: {
        ...filters.amenities,
        [key]: !filters.amenities[key],
      },
    });
  };

  return (
    <FilterSection
      title="Amenities"
      icon={<Wifi className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-1">
        {amenitiesOptions.map((option) => (
          <label
            key={option.key}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={!!filters.amenities[option.key]}
              onChange={() => toggleAmenity(option.key)}
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <span className="text-base">{option.icon}</span>
            <span className="text-xs text-gray-900 font-medium">{option.label}</span>
          </label>
        ))}
      </div>
    </FilterSection>
  );
}

// Rating Filters Component
function RatingFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const activeCount = (filters.quality.minRating && filters.quality.minRating > 0 ? 1 : 0) +
    (filters.quality.minReviewCount && filters.quality.minReviewCount > 0 ? 1 : 0);

  return (
    <FilterSection
      title="Rating & Reviews"
      icon={<Star className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-4">
        {/* Minimum Rating Slider */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Minimum Rating: {filters.quality.minRating || 0} ★
          </label>
          <input
            type="range"
            min="0"
            max="5"
            step="0.5"
            value={filters.quality.minRating || 0}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                quality: {
                  ...filters.quality,
                  minRating: Number(e.target.value),
                },
              })
            }
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-800 font-medium mt-1">
            <span>Any</span>
            <span>5★</span>
          </div>
        </div>

        {/* Quick Rating Buttons */}
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {[0, 3.5, 4, 4.5].map((rating) => (
            <button
              key={rating}
              onClick={() =>
                onFilterChange({
                  ...filters,
                  quality: {
                    ...filters.quality,
                    minRating: rating,
                  },
                })
              }
              className={`
                px-2 py-1 rounded-md text-xs font-medium transition-colors
                ${
                  filters.quality.minRating === rating
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {rating === 0 ? 'Any' : `${rating}+`}
            </button>
          ))}
        </div>

        {/* Verification Toggles */}
        <div className="space-y-1 pt-2 mt-2 border-t border-gray-200">
          <label className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={!!filters.quality.communityVerified}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  quality: {
                    ...filters.quality,
                    communityVerified: e.target.checked || undefined,
                  },
                })
              }
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300"
            />
            <span className="text-xs text-gray-900 font-medium">Community Verified</span>
          </label>
          <label className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={!!filters.quality.recentlyUpdated}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  quality: {
                    ...filters.quality,
                    recentlyUpdated: e.target.checked || undefined,
                  },
                })
              }
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300"
            />
            <span className="text-xs text-gray-900 font-medium">Recently Updated</span>
          </label>
        </div>
      </div>
    </FilterSection>
  );
}

// Price Filters Component
function PriceFilters({ filters, onFilterChange, isExpanded, onToggle }: any) {
  const priceRanges = [
    { value: '₹', label: 'Budget', description: 'Under ₹200' },
    { value: '₹₹', label: 'Moderate', description: '₹200-₹500' },
    { value: '₹₹₹', label: 'Upscale', description: '₹500-₹1000' },
    { value: '₹₹₹₹', label: 'Premium', description: 'Above ₹1000' },
  ];

  const activeCount = filters.price.priceRange?.length || 0;

  const togglePrice = (price: string) => {
    const current = filters.price.priceRange || [];
    const updated = current.includes(price as any)
      ? current.filter((p: string) => p !== price)
      : [...current, price as any];

    onFilterChange({
      ...filters,
      price: {
        ...filters.price,
        priceRange: updated.length > 0 ? updated : undefined,
      },
    });
  };

  return (
    <FilterSection
      title="Price Range"
      icon={<DollarSign className="w-5 h-5 text-gray-600" />}
      isExpanded={isExpanded}
      onToggle={onToggle}
      count={activeCount}
    >
      <div className="space-y-1.5">
        {priceRanges.map((range) => (
          <label
            key={range.value}
            className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-gray-50 cursor-pointer border border-gray-200"
          >
            <input
              type="checkbox"
              checked={filters.price.priceRange?.includes(range.value) || false}
              onChange={() => togglePrice(range.value)}
              className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300"
            />
            <div className="flex-1">
              <div className="font-semibold text-xs text-gray-900">
                {range.value} {range.label}
              </div>
              <div className="text-xs text-gray-600">{range.description}</div>
            </div>
          </label>
        ))}
      </div>
    </FilterSection>
  );
}

