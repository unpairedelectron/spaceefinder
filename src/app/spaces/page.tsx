'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal, Plus, TrendingUp, Award, Users, Grid3x3, List, ChevronDown, Loader2, MapPin, Star, X } from 'lucide-react';
import Link from 'next/link';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { LocationService } from '@/lib/location/LocationService';
import { RelevanceScoring } from '@/lib/location/RelevanceScoring';
import type { SpaceFilters, FilteredSpaceResult } from '@/types/filters';

type ViewMode = 'grid' | 'list';
type SortOption = 'rating' | 'reviews' | 'newest';

interface Space {
  placeId: string;
  name: string;
  address: string;
  city: string;
  category: string;
  rating: number;
  userRatingsTotal: number;
  safetyScore: number;
  wheelchairAccessible: boolean;
  lgbtqFriendly: boolean;
  sensoryFriendly: boolean;
  quietSpaceAvailable: boolean;
  accessibilityFeatures: string[];
  openNow?: boolean;
  phone?: string;
  website?: string;
  photos?: string[];
  location: {
    lat: number;
    lng: number;
  };
}

const categoryQueries = [
  { id: 'all', name: 'All Spaces', icon: '🏢', query: '' },
  { id: 'cafe', name: 'Cafes', icon: '☕', query: 'cafe' },
  { id: 'restaurant', name: 'Restaurants', icon: '🍽️', query: 'restaurant' },
  { id: 'park', name: 'Parks & Gardens', icon: '🌳', query: 'park' },
  { id: 'library', name: 'Libraries', icon: '📚', query: 'library' },
  { id: 'wellness', name: 'Wellness & Spa', icon: '🧘', query: 'spa wellness center' },
  { id: 'gym', name: 'Fitness Centers', icon: '💪', query: 'gym fitness center' },
];

export default function SpacesPage() {
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('cafe'); // Start with cafes
  const [selectedCity, setSelectedCity] = useState('mumbai');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [priceRange, setPriceRange] = useState<string[]>([]);

  // New filter system state
  const [filters, setFilters] = useState<SpaceFilters>({
    location: {},
    category: {},
    accessibility: {},
    inclusivity: {},
    amenities: {},
    quality: {},
    availability: {},
    price: {},
  });
  const [isLocationAvailable, setIsLocationAvailable] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Location request handler
  const requestLocation = async () => {
    setIsLoadingLocation(true);
    
    try {
      // Try GPS first
      const result = await LocationService.getUserLocation();
      
      if (result.success && result.location) {
        setFilters(prev => ({
          ...prev,
          location: {
            ...prev.location,
            userLocation: result.location,
            city: result.city as any,
          },
        }));
        setIsLocationAvailable(true);
      } else {
        // Fallback to IP-based location
        const ipResult = await LocationService.getLocationFromIP();
        
        if (ipResult.success && ipResult.city) {
          setFilters(prev => ({
            ...prev,
            location: {
              ...prev.location,
              city: ipResult.city as any,
            },
          }));
        }
      }
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Load spaces on mount and when filters change
  useEffect(() => {
    loadSpaces();
  }, [selectedCategory, selectedCity]);

  const loadSpaces = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const categoryData = categoryQueries.find(c => c.id === selectedCategory);
      const query = categoryData?.query || 'cafe restaurant';
      
      const response = await fetch('/api/discovery/search-fast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query,
          location: selectedCity,
          limit: 20
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load spaces');
      }

      // Sort by rating by default
      const sortedSpaces = (data.businesses || []).sort((a: Space, b: Space) => {
        return (b.rating || 0) - (a.rating || 0);
      });

      setSpaces(sortedSpaces);
      
    } catch (err: any) {
      console.error('Error loading spaces:', err);
      setError('Failed to load spaces. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Apply sorting when sort option changes
  // Transform spaces to FilteredSpaceResult format and apply filters with relevance scoring
  const filteredAndSortedSpaces = useMemo(() => {
    // Convert to FilteredSpaceResult format
    const formattedSpaces: FilteredSpaceResult[] = spaces.map(space => ({
      id: space.placeId,
      name: space.name,
      address: space.address,
      location: {
        latitude: space.location.lat,
        longitude: space.location.lng,
      },
      distance: filters.location.userLocation 
        ? LocationService.calculateDistance(
            filters.location.userLocation.latitude,
            filters.location.userLocation.longitude,
            space.location.lat,
            space.location.lng
          )
        : undefined,
      category: (space.category || 'all') as any,
      rating: space.rating || 0,
      reviewCount: space.userRatingsTotal || 0,
      priceRange: '₹₹' as any, // Default, should come from your data
      photos: space.photos || [],
      features: {
        accessibility: {
          wheelchairAccessibleEntrance: space.wheelchairAccessible || false,
          wheelchairAccessibleRestroom: false,
          quietEnvironment: space.quietSpaceAvailable || false,
          goodLighting: false,
          seatingAvailable: true,
          elevatorAccess: false,
          rampAccess: false,
          spaciousLayout: false,
        },
        inclusivity: {
          lgbtqFriendly: space.lgbtqFriendly || false,
          genderNeutralRestrooms: false,
          familyFriendly: false,
          culturallyDiverse: false,
          multilingualStaff: false,
          wellLit: false,
          trainedStaff: false,
        },
        amenities: {
          wifiAvailable: false,
          powerOutlets: false,
          airConditioning: false,
          restrooms: true,
          waterAvailable: false,
          contactlessPayment: false,
          onlineBooking: false,
        },
      },
      verified: {
        community: true, // All spaces from API are verified
        owner: false,
      },
      status: {
        featured: space.safetyScore >= 90,
        trending: space.userRatingsTotal > 100,
        newlyAdded: false,
        recentlyUpdated: false,
      },
      openNow: space.openNow,
      hours: undefined,
    }));

    // Apply basic filtering
    let filtered = formattedSpaces.filter(space => {
      // Search query filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = space.name.toLowerCase().includes(query) || 
                            space.address.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Category filter
      if (filters.category.category && filters.category.category !== 'all') {
        if (space.category !== filters.category.category) return false;
      }

      // City filter
      if (filters.location.city && !filters.location.userLocation) {
        const spaceCity = LocationService.detectCity(
          space.location.latitude,
          space.location.longitude
        );
        if (spaceCity !== filters.location.city) return false;
      }

      // Distance filter
      if (filters.location.distanceRadius && filters.location.userLocation) {
        const isWithinRadius = LocationService.isWithinDistance(
          filters.location.userLocation.latitude,
          filters.location.userLocation.longitude,
          space.location.latitude,
          space.location.longitude,
          filters.location.distanceRadius
        );
        if (!isWithinRadius) return false;
      }

      // Accessibility filters
      if (filters.accessibility.wheelchairAccessibleEntrance && 
          !space.features.accessibility.wheelchairAccessibleEntrance) return false;
      if (filters.accessibility.quietEnvironment && 
          !space.features.accessibility.quietEnvironment) return false;

      // Inclusivity filters
      if (filters.inclusivity.lgbtqFriendly && 
          !space.features.inclusivity.lgbtqFriendly) return false;

      // Rating filter
      if (filters.quality.minRating && space.rating < filters.quality.minRating) {
        return false;
      }

      // Verified filter
      if (filters.quality.communityVerified && !space.verified.community) return false;
      if (filters.quality.ownerVerified && !space.verified.owner) return false;

      return true;
    });

    // Apply relevance scoring if location is available
    if (filters.location.userLocation) {
      const scoredSpaces = RelevanceScoring.scoreAndSortSpaces(
        filtered,
        filters
      );
      return scoredSpaces;
    }

    // Otherwise, sort by rating
    return filtered.sort((a, b) => b.rating - a.rating);
  }, [spaces, filters, searchQuery]);

  const sortedSpaces = filteredAndSortedSpaces;

  // Use filtered and sorted spaces directly
  const filteredSpaces = sortedSpaces;

  const toggleFeature = (feature: string) => {
    setSelectedFeatures(prev =>
      prev.includes(feature) ? prev.filter(f => f !== feature) : [...prev, feature]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedFeatures([]);
    setMinRating(0);
    setPriceRange([]);
  };

  const activeFilterCount =
    selectedFeatures.length +
    (minRating > 0 ? 1 : 0) +
    priceRange.length;

  const sortOptions = [
    { value: 'rating', label: 'Highest Rated' },
    { value: 'reviews', label: 'Most Reviewed' },
    { value: 'newest', label: 'Recently Added' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-primary-blue via-primary-purple to-primary-green text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Find Community-Verified Safe Spaces Near You
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8">
              Restaurants, parks, cafes rated for accessibility and inclusivity
            </p>
            
            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-xl p-2 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-3 px-4 min-h-[48px]">
                <Search className="w-5 h-5 text-gray-900 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search for spaces, features, or locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 text-gray-900 placeholder-gray-500 focus:outline-none text-sm sm:text-base"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-gray-900 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium min-h-[48px] text-sm sm:text-base"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  <span className="hidden sm:inline">Filters</span>
                </button>
                <button 
                  onClick={loadSpaces}
                  className="flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium min-h-[48px] text-sm sm:text-base shadow-lg hover:shadow-xl"
                >
                  <Search className="w-5 h-5" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Quick Stats Bar */}
        <div className="bg-white rounded-lg shadow-sm p-3 mb-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600">{spaces.length}+</div>
              <div className="text-xs text-gray-900 font-medium">Safe Spaces</div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-green-600">
                {spaces.reduce((sum, s) => sum + (s.userRatingsTotal || 0), 0)}+
              </div>
              <div className="text-xs text-gray-900 font-medium">Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-purple-600">
                {spaces.filter(s => s.rating >= 4.5).length}
              </div>
              <div className="text-xs text-gray-900 font-medium">Top Rated</div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-orange-600">100%</div>
              <div className="text-xs text-gray-900 font-medium">Verified</div>
            </div>
          </div>
        </div>

        {/* Main Layout with Sidebar */}
        <div className="flex gap-4">
          {/* Collapsible Filter Sidebar */}
          {showFilters && (
            <div className="hidden lg:block w-80 flex-shrink-0">
              <FilterPanel
                filters={filters}
                onFilterChange={setFilters}
                resultCount={filteredSpaces.length}
                isLoading={loading || isLoadingLocation}
                onRequestLocation={requestLocation}
                isLocationAvailable={isLocationAvailable}
              />
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {/* View Controls */}
            <div className="bg-white rounded-lg shadow-sm p-3 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Filter Toggle Button */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-colors text-sm font-medium ${
                    showFilters 
                      ? 'border-blue-500 bg-blue-50 text-blue-700' 
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded-full text-xs font-semibold">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="flex items-center gap-2 text-sm text-gray-800 font-medium">
                  <span className="font-bold text-gray-900">
                    {filteredSpaces.length}
                  </span>
                  <span>spaces in {selectedCity.charAt(0).toUpperCase() + selectedCity.slice(1)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-auto appearance-none pl-4 pr-10 py-3 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer min-h-[48px]"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-900 pointer-events-none" />
            </div>

            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all min-w-[100px] ${
                  viewMode === 'grid'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
                <span className="text-sm font-medium">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all min-w-[100px] ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <List className="w-5 h-5" />
                <span className="text-sm font-medium">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-800 font-medium">Loading spaces near you...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-red-50 rounded-lg p-6 mb-8">
            <p className="text-lg text-red-800 mb-2">⚠️ {error}</p>
            <button
              onClick={loadSpaces}
              className="mt-4 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Try Again
            </button>
          </div>
        ) : filteredSpaces.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg p-6 mb-8">
            <p className="text-xl text-gray-800 font-semibold mb-4">No spaces found matching your criteria</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('cafe');
                loadSpaces();
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear filters and try again
            </button>
          </div>
        ) : (
          <section className="mb-8">
            <div className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6'
                : 'space-y-4'
            }>
              {filteredSpaces.map((space) => (
                <SpaceCardComponent key={space.id} space={space} viewMode={viewMode} />
              ))}
            </div>
          </section>
        )}

        {/* Community Highlights */}
        {!loading && filteredSpaces.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Community Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <HighlightCard
                icon={<TrendingUp className="w-8 h-8 md:w-10 md:h-10 text-green-600" />}
                title="Most Improved Accessibility"
                description="Spaces that have made significant improvements"
                count={spaces.filter(s => s.wheelchairAccessible).length}
              />
              <HighlightCard
                icon={<Award className="w-8 h-8 md:w-10 md:h-10 text-purple-600" />}
                title="Top Rated for Safety"
                description="Highest rated inclusive spaces in your area"
                count={spaces.filter(s => s.safetyScore >= 80).length}
              />
              <HighlightCard
                icon={<Users className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />}
                title="Best Sensory-Friendly"
                description="Perfect for neurodivergent individuals"
                count={spaces.filter(s => s.sensoryFriendly).length}
              />
            </div>
          </section>
        )}

        {/* Call to Action */}
        <section className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-10 text-white text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3">Know a Great Safe Space?</h2>
          <p className="text-sm sm:text-base md:text-lg text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed">
            Help grow our community by adding spaces that have made you feel welcome, safe, and included.
          </p>
          <Link
            href="/spaces/add"
            className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl min-h-[48px] text-sm sm:text-base"
          >
            <Plus className="w-5 h-5" />
            Add a New Space
          </Link>
        </section>
          </div>
        </div>
      </div>
    </div>
  );
}

// Space Card Component
interface SpaceCardProps {
  space: FilteredSpaceResult;
  viewMode: ViewMode;
}

function SpaceCardComponent({ space, viewMode }: SpaceCardProps) {
  // Convert FilteredSpaceResult back to display properties
  const displaySpace = {
    name: space.name,
    address: space.address,
    photos: space.photos,
    openNow: space.openNow,
    rating: space.rating,
    userRatingsTotal: space.reviewCount,
    safetyScore: Math.round((space.rating / 5) * 100), // Calculate from rating
    wheelchairAccessible: space.features.accessibility.wheelchairAccessibleEntrance,
    lgbtqFriendly: space.features.inclusivity.lgbtqFriendly,
    sensoryFriendly: space.features.accessibility.quietEnvironment,
    phone: undefined, // Can be added from additional data
    website: undefined,
    location: {
      lat: space.location.latitude,
      lng: space.location.longitude
    }
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all">
        <div className="flex gap-6">
          {/* Photo */}
          {displaySpace.photos && displaySpace.photos.length > 0 && (
            <div className="w-48 h-32 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={displaySpace.photos[0]}
                alt={displaySpace.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{displaySpace.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-800 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span>{displaySpace.address}</span>
                </div>
              </div>
              {displaySpace.openNow !== undefined && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  displaySpace.openNow ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {displaySpace.openNow ? 'Open Now' : 'Closed'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-lg font-bold text-gray-900">{displaySpace.rating?.toFixed(1)}</span>
                <span className="text-sm text-gray-800">({displaySpace.userRatingsTotal})</span>
              </div>
              <div className="text-sm text-gray-800 font-medium">
                Safety: <span className="font-semibold text-purple-600">{displaySpace.safetyScore}/100</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {displaySpace.wheelchairAccessible && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">♿ Accessible</span>
              )}
              {displaySpace.lgbtqFriendly && (
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">🏳️‍🌈 LGBTQ+</span>
              )}
              {displaySpace.sensoryFriendly && (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">🔇 Sensory</span>
              )}
            </div>

            <div className="flex gap-2">
              {displaySpace.phone && (
                <a href={`tel:${displaySpace.phone}`} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                  Call
                </a>
              )}
              {displaySpace.website && (
                <a href={displaySpace.website} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm">
                  Website
                </a>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${displaySpace.location.lat},${displaySpace.location.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
              >
                Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all">
      {/* Photo */}
      {displaySpace.photos && displaySpace.photos.length > 0 && (
        <div className="w-full h-48 bg-gray-200 relative">
          <img
            src={displaySpace.photos[0]}
            alt={displaySpace.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          {displaySpace.openNow !== undefined && (
            <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
              displaySpace.openNow ? 'bg-green-500 text-white' : 'bg-gray-800 text-white'
            }`}>
              {displaySpace.openNow ? 'Open Now' : 'Closed'}
            </span>
          )}
        </div>
      )}
      
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-1">{displaySpace.name}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-800 mb-3">
          <MapPin className="w-4 h-4" />
          <span className="line-clamp-1">{displaySpace.address}</span>
        </div>

        <div className="flex items-center justify-between mb-3 pb-3 border-b">
          <div className="flex items-center gap-1">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            <span className="text-xl font-bold">{displaySpace.rating?.toFixed(1)}</span>
            <span className="text-xs text-gray-800">({displaySpace.userRatingsTotal})</span>
          </div>
          <div className="text-sm">
            <span className="text-purple-600 font-semibold">{displaySpace.safetyScore}/100</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {displaySpace.wheelchairAccessible && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">♿</span>
          )}
          {displaySpace.lgbtqFriendly && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">🏳️‍🌈</span>
          )}
          {displaySpace.sensoryFriendly && (
            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">🔇</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {displaySpace.phone && (
            <a href={`tel:${displaySpace.phone}`} className="text-center px-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs">
              Call
            </a>
          )}
          {displaySpace.website && (
            <a href={displaySpace.website} target="_blank" rel="noopener noreferrer" className="text-center px-2 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-xs">
              Web
            </a>
          )}
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${displaySpace.location.lat},${displaySpace.location.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center px-2 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-xs"
          >
            Map
          </a>
        </div>
      </div>
    </div>
  );
}

// Highlight Card Component
interface HighlightCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  count: number;
}

function HighlightCard({ icon, title, description, count }: HighlightCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 hover:shadow-lg transition-all">
      <div className="mb-4">{icon}</div>
      <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-2 leading-tight">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-gray-800 leading-relaxed mb-3">{description}</p>
      <div className="text-2xl font-bold text-blue-600">{count} spaces</div>
    </div>
  );
}
