'use client';

import { useState } from 'react';
import { X, Check, ChevronDown, Filter as FilterIcon, Save, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface SearchFilter {
  id: string;
  category: 'features' | 'accessibility' | 'verification' | 'rating' | 'hours' | 'distance';
  label: string;
  value: string | number | boolean;
  icon?: string;
}

interface FilterChipsProps {
  filters: SearchFilter[];
  onFilterChange: (filters: SearchFilter[]) => void;
  className?: string;
}

export function FilterChips({ filters, onFilterChange, className = '' }: FilterChipsProps) {
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [savedPresets, setSavedPresets] = useState<Array<{name: string, filters: SearchFilter[]}>>([]);

  // Predefined quick filters
  const quickFilters: SearchFilter[] = [
    { id: 'verified', category: 'verification', label: 'Verified', value: true, icon: '✓' },
    { id: 'open-now', category: 'hours', label: 'Open Now', value: true, icon: '🕐' },
    { id: 'wheelchair', category: 'accessibility', label: 'Wheelchair Accessible', value: true, icon: '♿' },
    { id: 'lgbtq', category: 'features', label: 'LGBTQ+ Friendly', value: true, icon: '🏳️‍🌈' },
    { id: 'gender-neutral', category: 'accessibility', label: 'Gender Neutral Bathrooms', value: true, icon: '🚻' },
    { id: 'quiet-space', category: 'features', label: 'Quiet Space', value: true, icon: '🤫' },
    { id: 'mental-health', category: 'features', label: 'Mental Health Support', value: true, icon: '🧠' },
    { id: 'crisis-support', category: 'features', label: 'Crisis Support', value: true, icon: '🚨' },
    { id: 'high-rated', category: 'rating', label: '4+ Stars', value: 4, icon: '⭐' },
    { id: 'nearby', category: 'distance', label: 'Within 5 miles', value: 5, icon: '📍' }
  ];

  const toggleFilter = (filter: SearchFilter) => {
    const exists = filters.find(f => f.id === filter.id);
    
    if (exists) {
      // Remove filter
      onFilterChange(filters.filter(f => f.id !== filter.id));
    } else {
      // Add filter
      onFilterChange([...filters, filter]);
    }
  };

  const clearAllFilters = () => {
    onFilterChange([]);
  };

  const isFilterActive = (filterId: string) => {
    return filters.some(f => f.id === filterId);
  };

  // Save current filter preset
  const savePreset = () => {
    const name = prompt('Enter a name for this filter preset:');
    if (!name) return;

    const newPresets = [...savedPresets, { name, filters: [...filters] }];
    setSavedPresets(newPresets);
    localStorage.setItem('searchFilterPresets', JSON.stringify(newPresets));
  };

  // Load filter preset
  const loadPreset = (preset: {name: string, filters: SearchFilter[]}) => {
    onFilterChange(preset.filters);
    setShowFilterPanel(false);
  };

  // Delete preset
  const deletePreset = (index: number) => {
    const newPresets = savedPresets.filter((_, i) => i !== index);
    setSavedPresets(newPresets);
    localStorage.setItem('searchFilterPresets', JSON.stringify(newPresets));
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Active Filters Row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Filter Panel Toggle */}
        <button
          onClick={() => setShowFilterPanel(!showFilterPanel)}
          className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
        >
          <FilterIcon className="w-4 h-4" />
          <span>Filters</span>
          {filters.length > 0 && (
            <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded-full text-xs font-semibold">
              {filters.length}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilterPanel ? 'rotate-180' : ''}`} />
        </button>

        {/* Active Filter Chips */}
        {filters.map((filter) => (
          <motion.div
            key={filter.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium"
          >
            {filter.icon && <span>{filter.icon}</span>}
            <span>{filter.label}</span>
            <button
              onClick={() => toggleFilter(filter)}
              className="hover:bg-blue-200 rounded p-0.5 transition-colors"
              aria-label={`Remove ${filter.label} filter`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}

        {/* Clear All */}
        {filters.length > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-900 hover:text-gray-700 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilterPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
              {/* Quick Filters Section */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Filters</h3>
                <div className="flex flex-wrap gap-2">
                  {quickFilters.map((filter) => {
                    const isActive = isFilterActive(filter.id);
                    return (
                      <button
                        key={filter.id}
                        onClick={() => toggleFilter(filter)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {filter.icon && <span>{filter.icon}</span>}
                        <span>{filter.label}</span>
                        {isActive && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Saved Presets */}
              {savedPresets.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Saved Presets</h3>
                  <div className="space-y-2">
                    {savedPresets.map((preset, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                      >
                        <button
                          onClick={() => loadPreset(preset)}
                          className="flex-1 text-left text-sm font-medium text-gray-700 hover:text-blue-600"
                        >
                          {preset.name}
                          <span className="text-xs text-gray-900 ml-2">
                            ({preset.filters.length} filters)
                          </span>
                        </button>
                        <button
                          onClick={() => deletePreset(index)}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                          aria-label="Delete preset"
                        >
                          <Trash2 className="w-4 h-4 text-gray-900" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Save Current Filters */}
              {filters.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={savePreset}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Current Filters</span>
                  </button>
                </div>
              )}

              {/* Advanced Filters Placeholder */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Advanced</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Rating Filter */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Minimum Rating
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                      <option value="">Any rating</option>
                      <option value="3">3+ stars</option>
                      <option value="4">4+ stars</option>
                      <option value="4.5">4.5+ stars</option>
                    </select>
                  </div>

                  {/* Distance Filter */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Distance
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                      <option value="">Any distance</option>
                      <option value="1">Within 1 mile</option>
                      <option value="5">Within 5 miles</option>
                      <option value="10">Within 10 miles</option>
                      <option value="25">Within 25 miles</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
