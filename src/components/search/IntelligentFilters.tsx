'use client';

/**
 * Intelligent Filter Panel with Auto-Expand Suggestions
 * 
 * Features:
 * - Auto-expands relevant filters based on search query
 * - Pattern-matching intelligence (no AI API needed)
 * - Visual suggestion banner
 * - All original filter functionality
 */

import { useState, useEffect } from 'react';
import { 
  SlidersHorizontal, X, Star, MapPin, Shield, Heart, 
  Lightbulb, CheckCircle2, ChevronDown, ChevronUp
} from 'lucide-react';
import type { SearchFilters } from '@/lib/search/SearchEngine';
import { getSuggestedFilters, getFilterExplanation } from '@/lib/filterSuggestions';

interface IntelligentFiltersPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  searchQuery?: string; // For intelligent suggestions
}

export function IntelligentFiltersPanel({
  filters,
  onFiltersChange,
  searchQuery = ''
}: IntelligentFiltersPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['basic']) // Default: basic filters open
  );
  const [showSuggestion, setShowSuggestion] = useState(false);

  // 🧠 INTELLIGENT AUTO-EXPAND: Based on search query keywords
  useEffect(() => {
    if (searchQuery.trim()) {
      const suggestions = getSuggestedFilters(searchQuery);
      const newExpanded = new Set<string>();
      
      // Map filter categories to our sections
      suggestions.categories.forEach(category => {
        switch (category) {
          case 'geographic':
          case 'category':
          case 'rating':
            newExpanded.add('basic');
            break;
          case 'accessibility':
          case 'inclusivity':
          case 'neurodiversity':
            newExpanded.add('accessibility');
            break;
          case 'amenities':
          case 'timing':
          case 'price':
            newExpanded.add('amenities');
            break;
          case 'specialized':
          case 'community':
          case 'environmental':
            newExpanded.add('advanced');
            break;
        }
      });
      
      setExpandedSections(newExpanded);
      setShowSuggestion(true);
      
      // Hide suggestion after 5 seconds
      const timer = setTimeout(() => setShowSuggestion(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearAllFilters = () => {
    onFiltersChange({});
  };

  // Count active filters
  const activeCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'query') return false; // Don't count search query
    return value !== undefined && value !== null && value !== '';
  }).length;

  const CATEGORIES = [
    'All Categories',
    'Restaurants & Cafes',
    'Parks & Outdoor Spaces',
    'Libraries & Educational',
    'Shopping & Retail',
    'Entertainment',
    'Community Centers',
    'Healthcare Facilities',
    'Fitness & Wellness',
    'Religious Spaces',
    'Transportation Hubs',
    'Other Public Spaces'
  ];

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Filters</h3>
            {activeCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                {activeCount}
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
            >
              <X className="w-3 h-3" />
              Clear All
            </button>
          )}
        </div>

        {/* 💡 INTELLIGENT SUGGESTION BANNER */}
        {showSuggestion && searchQuery.trim() && (
          <div className="mt-3 p-2.5 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2 animate-in slide-in-from-top duration-300">
            <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-900">
              {getFilterExplanation(searchQuery)}
            </p>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto">
        {/* BASIC FILTERS */}
        <FilterSection
          title="Basic Filters"
          icon={<MapPin className="w-4 h-4" />}
          isExpanded={expandedSections.has('basic')}
          onToggle={() => toggleSection('basic')}
        >
          {/* Category */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select
              value={filters.category || ''}
              onChange={(e) => updateFilter('category', e.target.value || undefined)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-sm font-medium text-gray-700">
              <span>Minimum Rating</span>
              {filters.minRating && (
                <span className="text-xs text-blue-600">{filters.minRating}+ stars</span>
              )}
            </label>
            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={filters.minRating || 0}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                updateFilter('minRating', val > 0 ? val : undefined);
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-900">
              <span>Any</span>
              <span>5★</span>
            </div>
          </div>

          {/* Verified Only */}
          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.verified || false}
              onChange={(e) => updateFilter('verified', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Verified Spaces Only</span>
            {filters.verified && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>
        </FilterSection>

        {/* ACCESSIBILITY FILTERS */}
        <FilterSection
          title="Accessibility & Inclusivity"
          icon={<Shield className="w-4 h-4" />}
          isExpanded={expandedSections.has('accessibility')}
          onToggle={() => toggleSection('accessibility')}
        >
          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.wheelchairAccessible || false}
              onChange={(e) => updateFilter('wheelchairAccessible', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Wheelchair Accessible</span>
            {filters.wheelchairAccessible && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.lgbtqFriendly || false}
              onChange={(e) => updateFilter('lgbtqFriendly', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">LGBTQ+ Friendly</span>
            {filters.lgbtqFriendly && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.sensoryFriendly || false}
              onChange={(e) => updateFilter('sensoryFriendly', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Sensory-Friendly (Quiet, Calm)</span>
            {filters.sensoryFriendly && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.genderNeutralRestrooms || false}
              onChange={(e) => updateFilter('genderNeutralRestrooms', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Gender-Neutral Restrooms</span>
            {filters.genderNeutralRestrooms && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>
        </FilterSection>

        {/* AMENITIES & TIMING */}
        <FilterSection
          title="Amenities & Timing"
          icon={<Heart className="w-4 h-4" />}
          isExpanded={expandedSections.has('amenities')}
          onToggle={() => toggleSection('amenities')}
        >
          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.freeWifi || false}
              onChange={(e) => updateFilter('freeWifi', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Free WiFi</span>
            {filters.freeWifi && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.parkingAvailable || false}
              onChange={(e) => updateFilter('parkingAvailable', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Parking Available</span>
            {filters.parkingAvailable && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.openNow || false}
              onChange={(e) => updateFilter('openNow', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Open Now</span>
            {filters.openNow && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.outdoorSeating || false}
              onChange={(e) => updateFilter('outdoorSeating', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Outdoor Seating</span>
            {filters.outdoorSeating && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>
        </FilterSection>

        {/* ADVANCED FILTERS */}
        <FilterSection
          title="Advanced"
          icon={<Star className="w-4 h-4" />}
          isExpanded={expandedSections.has('advanced')}
          onToggle={() => toggleSection('advanced')}
        >
          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.petFriendly || false}
              onChange={(e) => updateFilter('petFriendly', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Pet-Friendly</span>
            {filters.petFriendly && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.familyFriendly || false}
              onChange={(e) => updateFilter('familyFriendly', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Family-Friendly</span>
            {filters.familyFriendly && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>

          <label className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.freeEntry || false}
              onChange={(e) => updateFilter('freeEntry', e.target.checked || undefined)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Free Entry</span>
            {filters.freeEntry && (
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            )}
          </label>
        </FilterSection>
      </div>
    </div>
  );
}

// Helper: Collapsible Filter Section
interface FilterSectionProps {
  title: string;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterSection({ title, icon, isExpanded, onToggle, children }: FilterSectionProps) {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="text-gray-600">{icon}</div>
          <span className="text-sm font-semibold text-gray-900">{title}</span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-gray-900" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-900" />
        )}
      </button>
      
      {isExpanded && (
        <div className="p-3 space-y-2 bg-white animate-in slide-in-from-top duration-200">
          {children}
        </div>
      )}
    </div>
  );
}
