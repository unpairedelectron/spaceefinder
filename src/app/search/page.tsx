/**
 * Unified Search & Discovery Page
 * 
 * Combines traditional search with location-based discovery:
 * - Auto-detects user location for proximity-based results
 * - Hybrid ranking: Search relevance + Location proximity
 * - All original search features preserved
 * - Seamless fallback when location unavailable
 * 
 * Features:
 * - Intelligent keyword search with location context
 * - Distance-based result ranking
 * - Advanced filters with location awareness
 * - Pagination and sorting
 * - Real-time location updates
 */

import { Suspense } from 'react';
import { SearchBar, SearchFiltersPanel } from '@/components/search/SearchComponents';
import { SearchResultsLoading } from '@/components/search/SearchResults';
import { SearchResultsClient } from './SearchResultsClient';

export const metadata = {
  title: 'Search Safe Spaces Near You | Safe Space Finder',
  description: 'Find safe spaces, mental health providers, and support services with intelligent location-based search.',
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Hero Search Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 sm:py-16 md:py-20 lg:py-24 px-4 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-3 animate-in fade-in slide-in-from-top-4 duration-500">
              Discover Safe Spaces Near You
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-100 animate-in fade-in slide-in-from-top-6 duration-500 delay-150">
              Search by keyword, category, or browse nearby inclusive spaces
            </p>
          </div>
          
          <div className="flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
            <SearchBar />
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6 mt-8 md:mt-12 max-w-3xl mx-auto">
            <div className="text-center animate-in fade-in zoom-in-95 duration-500 delay-500">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">10,000+</div>
              <div className="text-xs sm:text-sm md:text-base text-blue-100">Safe Spaces</div>
            </div>
            <div className="text-center animate-in fade-in zoom-in-95 duration-500 delay-600">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">📍</div>
              <div className="text-xs sm:text-sm md:text-base text-blue-100">Location-Aware</div>
            </div>
            <div className="text-center animate-in fade-in zoom-in-95 duration-500 delay-700">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">24/7</div>
              <div className="text-xs sm:text-sm md:text-base text-blue-100">Crisis Support</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-10">
        <Suspense fallback={<SearchLoadingSkeleton />}>
          <SearchResultsClient />
        </Suspense>
      </div>
    </div>
  );
}

function SearchLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
      {/* Filters Skeleton */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 md:p-6">
          <div className="h-6 bg-gray-200 rounded w-24 mb-6 animate-pulse"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Results Skeleton */}
      <div className="lg:col-span-3">
        <SearchResultsLoading count={6} />
      </div>
    </div>
  );
}
