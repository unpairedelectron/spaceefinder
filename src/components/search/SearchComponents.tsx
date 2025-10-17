'use client';

/**
 * Advanced Search Component
 * 
 * Features:
 * - Real-time search with autocomplete
 * - Advanced filtering UI
 * - Location-based search with geolocation
 * - Search results with sorting and pagination
 * - Modern UI with animations and accessibility
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Search, 
  MapPin, 
  X, 
  SlidersHorizontal, 
  Star,
  Filter,
  Sparkles,
  TrendingUp,
  Clock,
  ChevronDown,
  CheckCircle2,
  Heart,
  DollarSign,
  Users
} from 'lucide-react';
import type { SearchFilters, SearchResult } from '@/lib/search/SearchEngine';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LoadingSpinner, DotsLoader } from '@/components/ui/loading';
import { SkeletonCard } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  text: string;
  type: 'specialty' | 'treatment' | 'search' | 'provider';
  category: string;
  metadata?: any;
}

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches:', e);
      }
    }
  }, []);
  
  // Fetch suggestions with debounce
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        try {
          const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
          const data = await response.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
        } catch (error) {
          console.error('Failed to fetch suggestions:', error);
        }
      } else {
        setSuggestions([]);
        if (query.length === 0 && recentSearches.length > 0) {
          setShowSuggestions(true);
        } else {
          setShowSuggestions(false);
        }
      }
    }, 300);
    
    return () => clearTimeout(timer);
  }, [query, recentSearches.length]);
  
  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const saveRecentSearch = (searchQuery: string) => {
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };
  
  const handleSearch = useCallback((searchQuery: string) => {
    setLoading(true);
    saveRecentSearch(searchQuery);
    const params = new URLSearchParams(searchParams);
    params.set('q', searchQuery);
    params.set('page', '1'); // Reset to first page
    router.push(`/search?${params.toString()}`);
    setShowSuggestions(false);
  }, [router, searchParams]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleSearch(query.trim());
    }
  };
  
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'provider' && suggestion.metadata?.id) {
      router.push(`/providers/${suggestion.metadata.id}`);
    } else {
      setQuery(suggestion.text);
      handleSearch(suggestion.text);
    }
  };
  
  const handleUseLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const params = new URLSearchParams(searchParams);
          params.set('lat', position.coords.latitude.toString());
          params.set('lon', position.coords.longitude.toString());
          params.set('radius', '25'); // 25km default
          if (query) params.set('q', query);
          router.push(`/search?${params.toString()}`);
        },
        (error) => {
          console.error('Geolocation error:', error);
          alert('Unable to get your location. Please enable location services.');
        }
      );
    }
  };
  
  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };
  
  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'specialty': return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'treatment': return <Heart className="w-4 h-4 text-pink-500" />;
      case 'provider': return <Users className="w-4 h-4 text-blue-500" />;
      default: return <Search className="w-4 h-4 text-gray-900" />;
    }
  };
  
  return (
    <div className="relative w-full max-w-4xl">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center group">
          {/* Search Icon - Left side */}
          <div className="absolute left-4 sm:left-6 pointer-events-none">
            <Search className="w-5 h-5 sm:w-6 sm:h-6 text-gray-900 group-focus-within:text-blue-600 transition-colors" />
          </div>
          
          {/* Main Input */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => (suggestions.length > 0 || recentSearches.length > 0) && setShowSuggestions(true)}
            placeholder="Search for yoga, cafes, support groups..."
            className={cn(
              "w-full pl-14 sm:pl-16 pr-32 sm:pr-40 py-4 sm:py-5 text-base sm:text-lg",
              "border-2 border-gray-300 rounded-2xl",
              "focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100",
              "transition-all duration-200",
              "bg-white shadow-sm hover:shadow-md",
              "placeholder:text-gray-900"
            )}
          />
          
          {/* Right side action buttons container */}
          <div className="absolute right-2 flex items-center gap-1 sm:gap-2">
            {/* Clear Button */}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1.5 sm:p-2 text-gray-900 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                title="Clear search"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            
            {/* Location Button */}
            <button
              type="button"
              onClick={handleUseLocation}
              className="p-1.5 sm:p-2 text-gray-900 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all hidden sm:flex"
              title="Use my location"
            >
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            
            {/* Search Button */}
            <Button
              type="submit"
              disabled={!query.trim() || loading}
              variant="primary"
              size="sm"
              className="rounded-xl min-w-[80px] sm:min-w-[100px]"
              icon={loading ? undefined : Search}
              loading={loading}
            >
              <span className="hidden sm:inline">Search</span>
              <span className="sm:hidden">Go</span>
            </Button>
          </div>
        </div>
      </form>
      
      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div
          ref={suggestionsRef}
          className={cn(
            "absolute z-50 w-full mt-3 bg-white border border-gray-200 rounded-2xl shadow-2xl",
            "max-h-[500px] overflow-y-auto",
            "animate-in fade-in slide-in-from-top-2 duration-200"
          )}
        >
          {/* Recent Searches */}
          {query.length === 0 && recentSearches.length > 0 && (
            <div className="py-3 border-b border-gray-100">
              <div className="flex items-center justify-between px-5 mb-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-900 uppercase">
                  <Clock className="w-4 h-4" />
                  Recent Searches
                </div>
                <button
                  onClick={clearRecentSearches}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Clear
                </button>
              </div>
              {recentSearches.map((search, idx) => (
                <button
                  key={`recent-${idx}`}
                  onClick={() => {
                    setQuery(search);
                    handleSearch(search);
                  }}
                  className="w-full px-5 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 group"
                >
                  <Clock className="w-4 h-4 text-gray-900" />
                  <span className="text-gray-900 group-hover:text-blue-600">{search}</span>
                </button>
              ))}
            </div>
          )}
          
          {/* Suggestions */}
          {suggestions.length > 0 && Object.entries(
            suggestions.reduce((groups, suggestion) => {
              const category = suggestion.category;
              if (!groups[category]) groups[category] = [];
              groups[category].push(suggestion);
              return groups;
            }, {} as Record<string, SearchSuggestion[]>)
          ).map(([category, items]) => (
            <div key={category} className="py-3 border-b border-gray-100 last:border-b-0">
              <div className="px-5 py-1 text-xs font-semibold text-gray-900 uppercase flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                {category}
              </div>
              {items.map((suggestion, idx) => (
                <button
                  key={`${category}-${idx}`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-5 py-3 text-left hover:bg-gray-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    {getSuggestionIcon(suggestion.type)}
                    <span className="text-gray-900 group-hover:text-blue-600 font-medium">
                      {suggestion.text}
                    </span>
                  </div>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize group-hover:bg-blue-100 group-hover:text-blue-700">
                    {suggestion.type}
                  </span>
                </button>
              ))}
            </div>
          ))}
          
          {/* No Results */}
          {query.length >= 2 && suggestions.length === 0 && (
            <div className="px-5 py-8 text-center text-gray-900">
              <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No suggestions found</p>
              <p className="text-xs text-gray-900 mt-1">Try a different search term</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


export function SearchFiltersPanel({ 
  filters, 
  onFiltersChange 
}: { 
  filters: SearchFilters; 
  onFiltersChange: (filters: SearchFilters) => void;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  
  // Count active filters
  useEffect(() => {
    let count = 0;
    if (filters.verified) count++;
    if (filters.acceptingNewClients) count++;
    if (filters.acceptsSlidingScale) count++;
    if (filters.specialties && filters.specialties.length > 0) count += filters.specialties.length;
    if (filters.priceRange?.min || filters.priceRange?.max) count++;
    if (filters.minRating) count++;
    setActiveFiltersCount(count);
  }, [filters]);
  
  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };
  
  const handleArrayFilterToggle = (key: keyof SearchFilters, value: string) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(v => v !== value)
      : [...currentArray, value];
    onFiltersChange({ ...filters, [key]: newArray });
  };
  
  const clearAllFilters = () => {
    onFiltersChange({});
  };
  
  const hasActiveFilters = activeFiltersCount > 0;
  
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <SlidersHorizontal className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
              {hasActiveFilters && (
                <p className="text-xs text-gray-600">
                  {activeFiltersCount} {activeFiltersCount === 1 ? 'filter' : 'filters'} applied
                </p>
              )}
            </div>
          </div>
          
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              icon={X}
              className="text-gray-600 hover:text-red-600"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>
      
      {/* Filter Content */}
      <div className="p-6 space-y-6">
        {/* Quick Filters */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={filters.verified || false}
                onChange={(e) => handleFilterChange('verified', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
              {filters.verified && (
                <CheckCircle2 className="absolute -top-1 -right-1 w-4 h-4 text-green-500 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                Verified Providers Only
              </span>
              <p className="text-xs text-gray-900">Background checked and credentialed</p>
            </div>
          </label>
          
          <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={filters.acceptingNewClients || false}
                onChange={(e) => handleFilterChange('acceptingNewClients', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
              {filters.acceptingNewClients && (
                <CheckCircle2 className="absolute -top-1 -right-1 w-4 h-4 text-green-500 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                Accepting New Clients
              </span>
              <p className="text-xs text-gray-900">Available for immediate appointments</p>
            </div>
          </label>
          
          <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={filters.acceptsSlidingScale || false}
                onChange={(e) => handleFilterChange('acceptsSlidingScale', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
              {filters.acceptsSlidingScale && (
                <CheckCircle2 className="absolute -top-1 -right-1 w-4 h-4 text-green-500 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                Sliding Scale Fees
              </span>
              <p className="text-xs text-gray-900">Flexible pricing based on income</p>
            </div>
          </label>
        </div>
        
        {/* Distance Slider */}
        {filters.location && (
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Distance Radius</span>
              </div>
              <span className="text-lg font-bold text-blue-600">
                {filters.location.radius || 50} km
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={filters.location.radius || 50}
              onChange={(e) => handleFilterChange('location', {
                ...filters.location!,
                radius: parseInt(e.target.value)
              })}
              className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>5 km</span>
              <span>100 km</span>
            </div>
          </div>
        )}
        
        {/* Advanced Filters Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors group"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
              Advanced Filters
            </span>
          </div>
          <ChevronDown className={cn(
            "w-5 h-5 text-gray-900 transition-transform duration-200",
            showAdvanced && "rotate-180"
          )} />
        </button>
        
        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="space-y-6 pt-4 border-t border-gray-200 animate-in slide-in-from-top-2 duration-200">
            {/* Price Range */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-900 mb-3">
                <DollarSign className="w-4 h-4 text-green-600" />
                Price Range (per session)
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.priceRange?.min || ''}
                    onChange={(e) => handleFilterChange('priceRange', {
                      ...filters.priceRange,
                      min: e.target.value ? parseInt(e.target.value) : undefined
                    })}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                </div>
                <span className="text-gray-900 font-medium">to</span>
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.priceRange?.max || ''}
                    onChange={(e) => handleFilterChange('priceRange', {
                      ...filters.priceRange,
                      max: e.target.value ? parseInt(e.target.value) : undefined
                    })}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                </div>
              </div>
              {(filters.priceRange?.min || filters.priceRange?.max) && (
                <p className="text-xs text-gray-600 mt-2">
                  Showing providers with ${filters.priceRange.min || 0} - ${filters.priceRange.max || '∞'} per session
                </p>
              )}
            </div>
            
            {/* Minimum Rating */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-900 mb-3">
                <Star className="w-4 h-4 text-yellow-500" />
                Minimum Rating
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['', '3', '4', '4.5'].map((rating) => (
                  <button
                    key={rating || 'any'}
                    onClick={() => handleFilterChange('minRating', rating ? parseFloat(rating) : undefined)}
                    className={cn(
                      "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                      (filters.minRating?.toString() === rating || (!filters.minRating && !rating))
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                  >
                    {rating ? `${rating}+` : 'Any'}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-3">
                Sort Results By
              </label>
              <select
                value={filters.sortBy || 'relevance'}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all bg-white cursor-pointer"
              >
                <option value="relevance">Relevance</option>
                <option value="distance">Nearest First</option>
                <option value="rating">Highest Rated</option>
                <option value="price">Lowest Price</option>
                <option value="trust_score">Trust Score</option>
              </select>
            </div>
          </div>
        )}
      </div>
      
      {/* Apply Button (Mobile) */}
      <div className="p-4 bg-gray-50 border-t border-gray-200 lg:hidden">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          icon={Filter}
        >
          Apply Filters {hasActiveFilters && `(${activeFiltersCount})`}
        </Button>
      </div>
    </div>
  );
}
