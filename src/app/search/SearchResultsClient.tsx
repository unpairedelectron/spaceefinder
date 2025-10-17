'use client';

/**
 * Unified Search Results Client Component
 * 
 * Combines traditional search with location-based discovery:
 * - Automatic location detection (non-intrusive)
 * - Hybrid ranking: Search Relevance (60%) + Location Proximity (40%)
 * - Intelligent fallback to city-level when precise location unavailable
 * - All original search features preserved
 * - Seamless user experience with location context
 */

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, MapPin, Navigation, Loader2 } from 'lucide-react';
import type { SearchFilters, SearchResult } from '@/lib/search/SearchEngine';
import { IntelligentFiltersPanel } from '@/components/search/IntelligentFilters';
import { FilterChips, type SearchFilter } from '@/components/search/FilterChips';
import { Pagination as PaginationComponent } from '@/components/ui/Pagination';
import { useGeolocation } from '@/hooks/useGeolocation';
import DistanceBadge from '@/components/location/DistanceBadge';

export function SearchResultsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { location, loading: locationLoading, error: locationError, refreshLocation } = useGeolocation();
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeFilters, setActiveFilters] = useState<SearchFilter[]>([]);
  const [manualLocation, setManualLocation] = useState<string | null>(null);
  const [locationDismissed, setLocationDismissed] = useState(false);
  
  // Get effective location (auto-detected or manual)
  const effectiveLocation = manualLocation || location?.city || 'Pune';
  const hasLocation = !!(location?.latitude && location?.longitude);

  // Check if user dismissed location banner
  useEffect(() => {
    const dismissed = localStorage.getItem('location_banner_dismissed');
    if (dismissed) setLocationDismissed(true);
  }, []);

  // Build filters from URL params with location context
  const buildFilters = (): SearchFilters => {
    const filters: SearchFilters = {
      query: searchParams.get('q') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      pageSize: 20,
      sortBy: (searchParams.get('sortBy') as any) || 'relevance',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    };
    
    // Auto-add location if available and not already specified
    if (hasLocation && !filters.location) {
      filters.location = {
        latitude: location.latitude,
        longitude: location.longitude,
        radius: parseFloat(searchParams.get('radius') || '50')
      };
    }
    
    // Boolean filters
    if (searchParams.get('verified') === 'true') filters.verified = true;
    if (searchParams.get('slidingScale') === 'true') filters.acceptsSlidingScale = true;
    if (searchParams.get('acceptingNew') === 'true') filters.acceptingNewClients = true;
    
    // Price range
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      filters.priceRange = {
        min: minPrice ? parseFloat(minPrice) : undefined,
        max: maxPrice ? parseFloat(maxPrice) : undefined
      };
    }
    
    // Minimum rating
    const minRating = searchParams.get('minRating');
    if (minRating) {
      filters.minRating = parseFloat(minRating);
    }
    
    return filters;
  };
  
  // Save filters to localStorage for persistence
  const saveFiltersToStorage = (filters: SearchFilters) => {
    try {
      const filtersToSave = {
        verified: filters.verified,
        acceptsSlidingScale: filters.acceptsSlidingScale,
        acceptingNewClients: filters.acceptingNewClients,
        priceRange: filters.priceRange,
        minRating: filters.minRating,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };
      localStorage.setItem('searchFilters', JSON.stringify(filtersToSave));
    } catch (error) {
      console.error('Failed to save filters:', error);
    }
  };
  
  // Load filters from localStorage
  const loadFiltersFromStorage = () => {
    try {
      const saved = localStorage.getItem('searchFilters');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load filters:', error);
    }
    return null;
  };
  
  // Fetch results
  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const filters = buildFilters();
        const response = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filters })
        });
        
        if (!response.ok) {
          throw new Error('Search failed');
        }
        
        const data = await response.json();
        setResults(data);
      } catch (err) {
        console.error('Search error:', err);
        setError(err instanceof Error ? err.message : 'Search failed');
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [searchParams]);
  
  const handleFiltersChange = (newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    
    if (newFilters.query) params.set('q', newFilters.query);
    if (newFilters.page) params.set('page', newFilters.page.toString());
    if (newFilters.sortBy) params.set('sortBy', newFilters.sortBy);
    if (newFilters.sortOrder) params.set('sortOrder', newFilters.sortOrder);
    
    if (newFilters.location) {
      params.set('lat', newFilters.location.latitude.toString());
      params.set('lon', newFilters.location.longitude.toString());
      params.set('radius', (newFilters.location.radius || 50).toString());
    }
    
    if (newFilters.verified) params.set('verified', 'true');
    if (newFilters.acceptsSlidingScale) params.set('slidingScale', 'true');
    if (newFilters.acceptingNewClients) params.set('acceptingNew', 'true');
    
    if (newFilters.priceRange?.min) params.set('minPrice', newFilters.priceRange.min.toString());
    if (newFilters.priceRange?.max) params.set('maxPrice', newFilters.priceRange.max.toString());
    
    if (newFilters.minRating) params.set('minRating', newFilters.minRating.toString());
    
    // Save filters to localStorage
    saveFiltersToStorage(newFilters);
    
    router.push(`/search?${params.toString()}`);
  };
  
  const handlePageChange = (newPage: number) => {
    const currentFilters = buildFilters();
    handleFiltersChange({ ...currentFilters, page: newPage });
  };
  
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 text-lg mb-4">
          ⚠️ {error}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }
  
  return (
    <div className="relative">
      {/* Location Banner - Non-intrusive, dismissible */}
      {!locationDismissed && !hasLocation && !locationLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-1">
                Enable location for more accurate results
              </p>
              <p className="text-xs text-gray-700">
                Showing results in {effectiveLocation}. 
                <button 
                  onClick={() => refreshLocation()}
                  className="text-blue-600 hover:text-blue-700 font-medium ml-1"
                >
                  Enable precise location
                </button>
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setLocationDismissed(true);
              localStorage.setItem('location_banner_dismissed', 'true');
            }}
            className="text-gray-900 hover:text-gray-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Location Indicator Badge */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => setShowLocationModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
        >
          {locationLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Detecting location...</span>
            </>
          ) : hasLocation ? (
            <>
              <Navigation className="w-4 h-4 text-green-600" />
              <span>Near You • {location.city}</span>
            </>
          ) : (
            <>
              <MapPin className="w-4 h-4 text-gray-600" />
              <span>📍 {effectiveLocation}</span>
            </>
          )}
        </button>

        {hasLocation && (
          <span className="text-xs text-gray-600">
            Showing results within 50km
          </span>
        )}
      </div>

      {/* Location Selection Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowLocationModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Select Location</h3>
              <button onClick={() => setShowLocationModal(false)} className="text-gray-900 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  refreshLocation();
                  setManualLocation(null);
                  setShowLocationModal(false);
                }}
                className="w-full flex items-center gap-3 p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Navigation className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Use precise location</p>
                  <p className="text-xs text-gray-600">Accurate results based on GPS</p>
                </div>
              </button>

              {['Pune', 'Mumbai', 'Bangalore'].map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    setManualLocation(city);
                    setShowLocationModal(false);
                  }}
                  className={`w-full flex items-center gap-3 p-4 border-2 rounded-lg hover:bg-gray-50 transition-colors ${
                    effectiveLocation === city ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  <MapPin className="w-5 h-5 text-gray-600" />
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">Search in {city}</p>
                    <p className="text-xs text-gray-600">City-wide results</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="flex items-center justify-center gap-2 w-full sm:w-auto min-h-[48px] px-6 py-3 bg-white border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Filters</span>
          {showMobileFilters && <X className="w-5 h-5 ml-2" />}
        </button>
      </div>

      {/* Mobile Filters Overlay */}
      {showMobileFilters && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowMobileFilters(false)}>
          <div 
            className="absolute right-0 top-0 bottom-0 w-full sm:w-96 bg-white overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4">
              <IntelligentFiltersPanel
                filters={buildFilters()}
                searchQuery={searchParams.get('q') || ''}
                onFiltersChange={(filters: SearchFilters) => {
                  handleFiltersChange(filters);
                  setShowMobileFilters(false);
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Desktop Filters Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
          <div className="sticky top-6">
            <IntelligentFiltersPanel
              filters={buildFilters()}
              searchQuery={searchParams.get('q') || ''}
              onFiltersChange={handleFiltersChange}
            />
          </div>
        </div>
        
        {/* Results */}
        <div className="lg:col-span-3">
          {loading ? (
            <ResultsSkeleton />
          ) : !results || !results.results || results.results.length === 0 ? (
            <NoResults query={searchParams.get('q') || undefined} />
          ) : (
            <>
              {/* Results Header */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="text-sm sm:text-base text-gray-600">
                  Found <span className="font-semibold text-gray-900 text-lg">{results.total.toLocaleString()}</span>{' '}
                  {searchParams.get('q') ? (
                    <>
                      result{results.total !== 1 ? 's' : ''} for <span className="font-semibold text-gray-900">"{searchParams.get('q')}"</span>
                    </>
                  ) : (
                    <>space{results.total !== 1 ? 's' : ''}</>
                  )}
                  {hasLocation && (
                    <span className="text-blue-600 font-medium"> near you</span>
                  )}
                  {!hasLocation && effectiveLocation && (
                    <span className="text-gray-700"> in {effectiveLocation}</span>
                  )}
                  {results.executionTime && (
                    <span className="text-xs sm:text-sm text-gray-900 ml-2">
                      ({results.executionTime}ms)
                    </span>
                  )}
                </div>
                
                {/* Sort Options */}
                <select
                  value={`${searchParams.get('sortBy') || 'relevance'}-${searchParams.get('sortOrder') || 'desc'}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('-');
                    const currentFilters = buildFilters();
                    handleFiltersChange({ ...currentFilters, sortBy: sortBy as any, sortOrder: sortOrder as any });
                  }}
                  className="min-h-[48px] px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="relevance-desc">Most Relevant</option>
                  <option value="rating-desc">Highest Rated</option>
                  <option value="distance-asc">Nearest First</option>
                  <option value="price-asc">Lowest Price</option>
                  <option value="reviews-desc">Most Reviewed</option>
                </select>
              </div>
              
              {/* Provider Cards */}
              <div className="space-y-4 md:space-y-6">
                {results.results.map((provider: any) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))}
              </div>
              
              {/* Pagination */}
              {results.total > results.pageSize && (
                <div className="mt-8">
                  <PaginationComponent
                    currentPage={results.page}
                    totalPages={Math.ceil(results.total / results.pageSize)}
                    onPageChange={handlePageChange}
                    showFirstLast={true}
                    maxVisible={5}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ProviderCard({ provider }: { provider: any }) {
  const distance = provider.distance;
  const rating = provider.rating || provider.average_rating || 0;
  const reviewCount = provider.totalRatings || provider.total_reviews || 0;
  const specialties = provider.features || provider.specialties || [];
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 hover:shadow-lg hover:border-gray-300 transition-all duration-300">
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Avatar */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold flex-shrink-0">
          {provider.name.charAt(0)}
        </div>
        
        <div className="flex-1 min-w-0 w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900 mb-1 leading-tight">
                {provider.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                {(provider.category || provider.type) && (
                  <span className="capitalize">{(provider.category || provider.type).replace(/_/g, ' ')}</span>
                )}
                {provider.verified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    ✓ Verified
                  </span>
                )}
              </div>
            </div>
            
            {distance && (
              <div className="flex-shrink-0">
                <DistanceBadge
                  distance={distance}
                  showIcon={true}
                  variant="compact"
                />
              </div>
            )}
          </div>
          
          {/* Rating */}
          {rating > 0 && (
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 sm:w-5 sm:h-5 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm sm:text-base text-gray-600">
                <span className="font-semibold text-gray-900">{rating.toFixed(1)}</span> ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          )}
          
          {/* Description */}
          <p className="text-sm sm:text-base text-gray-700 mb-4 line-clamp-2 leading-relaxed">
            {provider.description}
          </p>
          
          {/* Specialties */}
          {specialties && specialties.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {specialties.slice(0, 5).map((specialty: string, idx: number) => (
                <span
                  key={`${specialty}-${idx}`}
                  className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
                >
                  {specialty}
                </span>
              ))}
              {specialties.length > 5 && (
                <span className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-gray-100 text-gray-800">
                  +{specialties.length - 5} more
                </span>
              )}
            </div>
          )}
          
          {/* Footer */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-gray-200">
            <div className="text-sm sm:text-base text-gray-600">
              {provider.accepting_new_clients !== false ? (
                <span className="text-green-600 font-medium flex items-center gap-1">
                  <span className="text-lg">✓</span> Open now
                </span>
              ) : (
                <span className="text-gray-900 flex items-center gap-1">
                  <span className="text-lg">•</span> Currently closed
                </span>
              )}
            </div>
            
            <a
              href={provider.website || `/spaces/${provider.id}`}
              target={provider.website ? "_blank" : undefined}
              rel={provider.website ? "noopener noreferrer" : undefined}
              className="inline-flex items-center justify-center w-full sm:w-auto min-h-[48px] px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-300 text-sm sm:text-base font-semibold shadow-sm hover:shadow-md"
            >
              {provider.website ? 'Visit Website' : 'View Details'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function NoResults({ query }: { query?: string }) {
  return (
    <div className="text-center py-12 sm:py-16 md:py-20 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 md:p-12">
      <div className="text-gray-900 text-5xl sm:text-6xl md:text-7xl mb-6">🔍</div>
      <h3 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-900 mb-3">
        No providers found
      </h3>
      <p className="text-base sm:text-lg text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
        {query
          ? `We couldn't find any providers matching "${query}". Try adjusting your search terms or filters.`
          : "Try adjusting your filters or search criteria to find mental health providers in your area."}
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => window.location.href = '/search'}
          className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold text-sm sm:text-base shadow-md hover:shadow-lg"
        >
          Clear All Filters
        </button>
        <a
          href="/crisis-support"
          className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-semibold text-sm sm:text-base"
        >
          Get Immediate Support
        </a>
      </div>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="space-y-4 md:space-y-6">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 animate-pulse">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded-full flex-shrink-0"></div>
            <div className="flex-1 space-y-3 w-full">
              <div className="h-6 sm:h-7 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-4/5"></div>
              <div className="flex gap-2 flex-wrap">
                <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
                <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
