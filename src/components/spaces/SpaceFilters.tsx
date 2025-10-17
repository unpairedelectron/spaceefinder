'use client';

import { SpaceFilterState, SpaceCategory, AccessibilityFeature, InclusionFeature, NeurodiversityFeature, SafetyFeature } from '@/types/safeSpace';
import { 
  SPACE_CATEGORIES,
  ACCESSIBILITY_FEATURES,
  INCLUSION_FEATURES,
  NEURODIVERSITY_FEATURES,
  SAFETY_FEATURES,
  DEFAULT_FILTERS
} from '@/lib/constants/safeSpaces';
import { X, ChevronDown, ChevronUp, MapPin, DollarSign, Star, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface SpaceFiltersProps {
  filters: SpaceFilterState;
  onFiltersChange: (filters: SpaceFilterState) => void;
  onClose?: () => void;
  variant?: 'sidebar' | 'modal';
  resultCount?: number;
}

export function SpaceFilters({ 
  filters, 
  onFiltersChange, 
  onClose, 
  variant = 'sidebar',
  resultCount 
}: SpaceFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    location: true,
    categories: true,
    accessibility: false,
    inclusion: false,
    neurodiversity: false,
    safety: false,
    ratings: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleCategoryToggle = (category: SpaceCategory) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    onFiltersChange({ ...filters, categories: newCategories });
  };

  const handleAccessibilityToggle = (feature: AccessibilityFeature) => {
    const newFeatures = filters.accessibility.includes(feature)
      ? filters.accessibility.filter(f => f !== feature)
      : [...filters.accessibility, feature];
    onFiltersChange({ ...filters, accessibility: newFeatures });
  };

  const handleInclusionToggle = (feature: InclusionFeature) => {
    const newFeatures = filters.inclusion.includes(feature)
      ? filters.inclusion.filter(f => f !== feature)
      : [...filters.inclusion, feature];
    onFiltersChange({ ...filters, inclusion: newFeatures });
  };

  const handleNeurodiversityToggle = (feature: NeurodiversityFeature) => {
    const newFeatures = filters.neurodiversity.includes(feature)
      ? filters.neurodiversity.filter(f => f !== feature)
      : [...filters.neurodiversity, feature];
    onFiltersChange({ ...filters, neurodiversity: newFeatures });
  };

  const handleSafetyToggle = (feature: SafetyFeature) => {
    const newFeatures = filters.safety.includes(feature)
      ? filters.safety.filter(f => f !== feature)
      : [...filters.safety, feature];
    onFiltersChange({ ...filters, safety: newFeatures });
  };

  const handlePriceRangeToggle = (price: '$' | '$$' | '$$$' | '$$$$') => {
    const newPriceRange = filters.priceRange.includes(price)
      ? filters.priceRange.filter(p => p !== price)
      : [...filters.priceRange, price];
    onFiltersChange({ ...filters, priceRange: newPriceRange });
  };

  const handleReset = () => {
    onFiltersChange(DEFAULT_FILTERS);
  };

  const getActiveFilterCount = () => {
    return (
      filters.categories.length +
      filters.accessibility.length +
      filters.inclusion.length +
      filters.neurodiversity.length +
      filters.safety.length +
      filters.priceRange.length +
      (filters.minRating > 0 ? 1 : 0) +
      (filters.verifiedOnly ? 1 : 0) +
      (filters.ownerClaimedOnly ? 1 : 0)
    );
  };

  const isModal = variant === 'modal';

  return (
    <div className={`bg-white ${isModal ? 'rounded-t-2xl sm:rounded-lg max-h-[90vh] overflow-hidden flex flex-col' : 'h-full'}`}>
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between z-10">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Filter Spaces</h2>
          {getActiveFilterCount() > 0 && (
            <p className="text-sm text-gray-900 mt-0.5">
              {getActiveFilterCount()} filter{getActiveFilterCount() !== 1 ? 's' : ''} active
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="text-sm text-primary-blue hover:text-blue-600 font-medium"
          >
            Reset
          </button>
          {isModal && onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close filters"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className={`overflow-y-auto flex-1 ${isModal ? '' : 'pb-6'}`}>
        <div className="px-4 sm:px-6 py-4 space-y-6">
          {/* Location & Radius */}
          <FilterSection
            title="Location"
            isExpanded={expandedSections.location}
            onToggle={() => toggleSection('location')}
            icon={<MapPin className="w-5 h-5 text-primary-blue" />}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Current Location</span>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Search Radius
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {([1, 5, 10, 25] as const).map((radius) => (
                    <button
                      key={radius}
                      onClick={() => onFiltersChange({ ...filters, radius })}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                        filters.radius === radius
                          ? 'bg-primary-blue text-white border-primary-blue'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {radius} mi
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </FilterSection>

          {/* Categories */}
          <FilterSection
            title="Categories"
            isExpanded={expandedSections.categories}
            onToggle={() => toggleSection('categories')}
            count={filters.categories.length}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.values(SPACE_CATEGORIES).map((category) => (
                <label
                  key={category.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(category.id as SpaceCategory)}
                    onChange={() => handleCategoryToggle(category.id as SpaceCategory)}
                    className="w-4 h-4 text-primary-blue border-gray-300 rounded focus:ring-primary-blue"
                  />
                  <span className="text-sm font-medium text-gray-700">{category.label}</span>
                </label>
              ))}
            </div>
          </FilterSection>

          {/* Accessibility Features */}
          <FilterSection
            title="Accessibility Features"
            isExpanded={expandedSections.accessibility}
            onToggle={() => toggleSection('accessibility')}
            count={filters.accessibility.length}
            color="text-primary-blue"
          >
            <div className="space-y-2">
              {Object.values(ACCESSIBILITY_FEATURES).map((feature) => (
                <label
                  key={feature.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.accessibility.includes(feature.id as AccessibilityFeature)}
                    onChange={() => handleAccessibilityToggle(feature.id as AccessibilityFeature)}
                    className="mt-0.5 w-4 h-4 text-primary-blue border-gray-300 rounded focus:ring-primary-blue"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{feature.label}</div>
                    <div className="text-xs text-gray-900 mt-0.5">{feature.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </FilterSection>

          {/* Identity & Inclusion */}
          <FilterSection
            title="Identity & Inclusion"
            isExpanded={expandedSections.inclusion}
            onToggle={() => toggleSection('inclusion')}
            count={filters.inclusion.length}
            color="text-primary-purple"
          >
            <div className="space-y-2">
              {Object.values(INCLUSION_FEATURES).map((feature) => (
                <label
                  key={feature.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-purple-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.inclusion.includes(feature.id as InclusionFeature)}
                    onChange={() => handleInclusionToggle(feature.id as InclusionFeature)}
                    className="mt-0.5 w-4 h-4 text-primary-purple border-gray-300 rounded focus:ring-primary-purple"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{feature.label}</div>
                    <div className="text-xs text-gray-900 mt-0.5">{feature.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </FilterSection>

          {/* Neurodiversity Support */}
          <FilterSection
            title="Neurodiversity Support"
            isExpanded={expandedSections.neurodiversity}
            onToggle={() => toggleSection('neurodiversity')}
            count={filters.neurodiversity.length}
            color="text-primary-green"
          >
            <div className="space-y-2">
              {Object.values(NEURODIVERSITY_FEATURES).map((feature) => (
                <label
                  key={feature.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-green-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.neurodiversity.includes(feature.id as NeurodiversityFeature)}
                    onChange={() => handleNeurodiversityToggle(feature.id as NeurodiversityFeature)}
                    className="mt-0.5 w-4 h-4 text-primary-green border-gray-300 rounded focus:ring-primary-green"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{feature.label}</div>
                    <div className="text-xs text-gray-900 mt-0.5">{feature.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </FilterSection>

          {/* Safety & Comfort */}
          <FilterSection
            title="Safety & Comfort"
            isExpanded={expandedSections.safety}
            onToggle={() => toggleSection('safety')}
            count={filters.safety.length}
            color="text-caution-orange"
          >
            <div className="space-y-2">
              {Object.values(SAFETY_FEATURES).map((feature) => (
                <label
                  key={feature.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-orange-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={filters.safety.includes(feature.id as SafetyFeature)}
                    onChange={() => handleSafetyToggle(feature.id as SafetyFeature)}
                    className="mt-0.5 w-4 h-4 text-caution-orange border-gray-300 rounded focus:ring-caution-orange"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{feature.label}</div>
                    <div className="text-xs text-gray-900 mt-0.5">{feature.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </FilterSection>

          {/* Ratings & Verification */}
          <FilterSection
            title="Ratings & Verification"
            isExpanded={expandedSections.ratings}
            onToggle={() => toggleSection('ratings')}
          >
            <div className="space-y-4">
              {/* Minimum Rating */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  Minimum Rating: {filters.minRating > 0 ? filters.minRating.toFixed(1) : 'Any'}
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={filters.minRating}
                  onChange={(e) => onFiltersChange({ ...filters, minRating: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
                <div className="flex justify-between text-xs text-gray-900 mt-1">
                  <span>Any</span>
                  <span>5.0</span>
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-900" />
                  Price Range
                </label>
                <div className="flex gap-2">
                  {(['$', '$$', '$$$', '$$$$'] as const).map((price) => (
                    <button
                      key={price}
                      onClick={() => handlePriceRangeToggle(price)}
                      className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                        filters.priceRange.includes(price)
                          ? 'bg-primary-green text-white border-primary-green'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {price}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verification Options */}
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-green-50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.verifiedOnly}
                    onChange={(e) => onFiltersChange({ ...filters, verifiedOnly: e.target.checked })}
                    className="w-4 h-4 text-primary-green border-gray-300 rounded focus:ring-primary-green"
                  />
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-green" />
                    <span className="text-sm font-medium text-gray-900">Community Verified Only</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={filters.ownerClaimedOnly}
                    onChange={(e) => onFiltersChange({ ...filters, ownerClaimedOnly: e.target.checked })}
                    className="w-4 h-4 text-primary-blue border-gray-300 rounded focus:ring-primary-blue"
                  />
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-blue" />
                    <span className="text-sm font-medium text-gray-900">Owner-Claimed Spaces</span>
                  </div>
                </label>
              </div>
            </div>
          </FilterSection>
        </div>
      </div>

      {/* Footer (Mobile) */}
      {isModal && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 sm:px-6 py-4">
          <button
            onClick={onClose}
            className="w-full bg-primary-blue text-white py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            {resultCount !== undefined ? `See ${resultCount} Results` : 'Apply Filters'}
          </button>
        </div>
      )}
    </div>
  );
}

// Filter Section Component
interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  count?: number;
  icon?: React.ReactNode;
  color?: string;
}

function FilterSection({ 
  title, 
  children, 
  isExpanded, 
  onToggle, 
  count, 
  icon,
  color = 'text-gray-900' 
}: FilterSectionProps) {
  return (
    <div className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between mb-3 group"
      >
        <div className="flex items-center gap-2">
          {icon}
          <h3 className={`font-semibold ${color} group-hover:opacity-80 transition-opacity`}>
            {title}
          </h3>
          {count !== undefined && count > 0 && (
            <span className="bg-primary-blue text-white text-xs px-2 py-0.5 rounded-full font-medium">
              {count}
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-900" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-900" />
        )}
      </button>
      {isExpanded && <div>{children}</div>}
    </div>
  );
}
