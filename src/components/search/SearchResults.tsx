'use client';

/**
 * Search Results Components
 * 
 * Features:
 * - Active filter chips
 * - Results grid with loading states
 * - Empty state with suggestions
 * - Result cards with animations
 */

import Image from 'next/image';
import { X, MapPin, Star, Heart, CheckCircle, AlertCircle } from 'lucide-react';
import { SkeletonCard } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { blurDataURLs } from '@/lib/image-blur';
import type { SearchFilters } from '@/lib/search/SearchEngine';

interface ActiveFiltersProps {
  filters: SearchFilters;
  onRemoveFilter: (key: keyof SearchFilters, value?: any) => void;
  onClearAll: () => void;
}

export function ActiveFiltersChips({ filters, onRemoveFilter, onClearAll }: ActiveFiltersProps) {
  const chips: Array<{ key: keyof SearchFilters; label: string; value?: any }> = [];
  
  if (filters.verified) {
    chips.push({ key: 'verified', label: 'Verified Only' });
  }
  
  if (filters.acceptingNewClients) {
    chips.push({ key: 'acceptingNewClients', label: 'Accepting New Clients' });
  }
  
  if (filters.acceptsSlidingScale) {
    chips.push({ key: 'acceptsSlidingScale', label: 'Sliding Scale' });
  }
  
  if (filters.priceRange?.min || filters.priceRange?.max) {
    chips.push({
      key: 'priceRange',
      label: `$${filters.priceRange.min || 0} - $${filters.priceRange.max || '∞'}`,
    });
  }
  
  if (filters.minRating) {
    chips.push({
      key: 'minRating',
      label: `${filters.minRating}+ Stars`,
    });
  }
  
  if (filters.location?.radius) {
    chips.push({
      key: 'location',
      label: `Within ${filters.location.radius} km`,
    });
  }
  
  if (chips.length === 0) return null;
  
  return (
    <div className="flex flex-wrap items-center gap-2 p-4 bg-blue-50 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top-2 duration-200">
      <span className="text-sm font-medium text-gray-700">Active Filters:</span>
      
      {chips.map((chip, idx) => (
        <button
          key={`${chip.key}-${idx}`}
          onClick={() => onRemoveFilter(chip.key, chip.value)}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-blue-200 rounded-full text-sm font-medium text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all group shadow-sm"
        >
          <span>{chip.label}</span>
          <X className="w-3.5 h-3.5 text-gray-900 group-hover:text-red-600" />
        </button>
      ))}
      
      <button
        onClick={onClearAll}
        className="ml-2 text-sm font-medium text-blue-600 hover:text-blue-700 underline"
      >
        Clear All
      </button>
    </div>
  );
}

interface SearchResultsLoadingProps {
  count?: number;
}

export function SearchResultsLoading({ count = 6 }: SearchResultsLoadingProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}

interface SearchEmptyStateProps {
  query?: string;
  hasFilters?: boolean;
  onClearFilters?: () => void;
}

export function SearchEmptyState({ query, hasFilters, onClearFilters }: SearchEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-in fade-in zoom-in-95 duration-300">
      <div className="relative mb-6">
        <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
          <AlertCircle className="w-16 h-16 text-gray-900" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">🔍</span>
        </div>
      </div>
      
      <h3 className="text-2xl font-bold text-gray-900 mb-3">
        {query ? `No results found for "${query}"` : 'No results found'}
      </h3>
      
      <p className="text-gray-600 mb-6 max-w-md">
        {hasFilters
          ? "We couldn't find any providers matching your filters. Try adjusting your search criteria."
          : "Try searching with different keywords or adjusting your location."}
      </p>
      
      <div className="flex flex-col sm:flex-row gap-3">
        {hasFilters && onClearFilters && (
          <Button variant="primary" size="lg" onClick={onClearFilters} icon={X}>
            Clear All Filters
          </Button>
        )}
        
        <Button variant="outline" size="lg" onClick={() => window.location.href = '/explore'}>
          Browse All Providers
        </Button>
      </div>
      
      {/* Suggestions */}
      <div className="mt-12 w-full max-w-2xl">
        <h4 className="text-sm font-semibold text-gray-700 mb-4 text-left">
          Search Tips:
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Try broader terms</p>
              <p className="text-xs text-gray-600">Use general keywords instead of specific names</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Expand your radius</p>
              <p className="text-xs text-gray-600">Increase the distance filter for more options</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Check for typos</p>
              <p className="text-xs text-gray-600">Make sure your search terms are spelled correctly</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900">Remove filters</p>
              <p className="text-xs text-gray-600">Some filters may be too restrictive</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SearchResultsHeaderProps {
  totalResults: number;
  query?: string;
  searchTime?: number;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export function SearchResultsHeader({
  totalResults,
  query,
  searchTime,
  viewMode,
  onViewModeChange,
}: SearchResultsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          {totalResults.toLocaleString()} {totalResults === 1 ? 'Result' : 'Results'}
          {query && <span className="text-gray-600"> for "{query}"</span>}
        </h2>
        {searchTime && (
          <p className="text-sm text-gray-600 mt-1">
            Found in {searchTime.toFixed(2)} seconds
          </p>
        )}
      </div>
      
      {/* View Mode Toggle */}
      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => onViewModeChange('grid')}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium transition-all",
            viewMode === 'grid'
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          )}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </button>
        <button
          onClick={() => onViewModeChange('list')}
          className={cn(
            "px-4 py-2 rounded-md text-sm font-medium transition-all",
            viewMode === 'list'
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          )}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface ProviderCardProps {
  provider: {
    id: string;
    name: string;
    specialty: string;
    rating?: number;
    reviewCount?: number;
    distance?: number;
    priceRange?: string;
    verified?: boolean;
    acceptingNewClients?: boolean;
    image?: string;
  };
  viewMode?: 'grid' | 'list';
}

export function ProviderCard({ provider, viewMode = 'grid' }: ProviderCardProps) {
  const isListView = viewMode === 'list';
  
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100",
        isListView ? "flex flex-row" : "flex flex-col",
        "animate-in fade-in slide-in-from-bottom-4 duration-300"
      )}
    >
      {/* Provider Image */}
      <div className={cn(
        "relative overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100",
        isListView ? "w-48 flex-shrink-0" : "h-48"
      )}>
        {provider.image ? (
          <Image
            src={provider.image}
            alt={provider.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
            placeholder="blur"
            blurDataURL={blurDataURLs.space}
            sizes={isListView ? "192px" : "(max-width: 768px) 100vw, 50vw"}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl text-gray-300">
            👤
          </div>
        )}
        
        {/* Verified Badge */}
        {provider.verified && (
          <div className="absolute top-3 right-3 bg-blue-600 text-white p-2 rounded-full shadow-lg">
            <CheckCircle className="w-5 h-5" />
          </div>
        )}
        
        {/* Accepting Badge */}
        {provider.acceptingNewClients && (
          <div className="absolute bottom-3 left-3 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
            Accepting New Clients
          </div>
        )}
      </div>
      
      {/* Provider Info */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
          {provider.name}
        </h3>
        
        <p className="text-sm text-gray-600 mb-3">{provider.specialty}</p>
        
        {/* Rating & Distance */}
        <div className="flex items-center gap-4 mb-4">
          {provider.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-semibold text-gray-900">{provider.rating}</span>
              {provider.reviewCount && (
                <span className="text-xs text-gray-900">({provider.reviewCount})</span>
              )}
            </div>
          )}
          
          {provider.distance && (
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>{provider.distance.toFixed(1)} km</span>
            </div>
          )}
        </div>
        
        {/* Price Range */}
        {provider.priceRange && (
          <p className="text-sm text-gray-700 mb-4">
            <span className="font-semibold">Fee:</span> {provider.priceRange}
          </p>
        )}
        
        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <Button
            variant="primary"
            size="sm"
            fullWidth
            onClick={() => window.location.href = `/providers/${provider.id}`}
          >
            View Profile
          </Button>
          <button
            className="p-2 text-gray-900 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Save to favorites"
          >
            <Heart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
