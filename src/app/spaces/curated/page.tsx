'use client';

/**
 * Curated Top 20 Safe Spaces
 * Pre-loaded best cafes, restaurants, wellness centers, parks, etc.
 * Users can filter by category, city, accessibility features, and rating
 */

import { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Star, Loader2, X } from 'lucide-react';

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
  openNow: boolean;
  phone?: string;
  website?: string;
  photos?: string[];
  location: {
    lat: number;
    lng: number;
  };
}

const categories = [
  { id: 'all', name: 'All Spaces', icon: '🏢', query: '' },
  { id: 'cafe', name: 'Cafes', icon: '☕', query: 'cafe' },
  { id: 'restaurant', name: 'Restaurants', icon: '🍽️', query: 'restaurant' },
  { id: 'park', name: 'Parks & Gardens', icon: '🌳', query: 'park' },
  { id: 'library', name: 'Libraries', icon: '📚', query: 'library' },
  { id: 'wellness', name: 'Wellness & Spa', icon: '🧘', query: 'spa wellness center' },
  { id: 'gym', name: 'Fitness Centers', icon: '💪', query: 'gym fitness center' },
];

const cities = ['Mumbai', 'Pune'];

const features = [
  { id: 'wheelchairAccessible', label: 'Wheelchair Accessible', icon: '♿' },
  { id: 'lgbtqFriendly', label: 'LGBTQ+ Friendly', icon: '🏳️‍🌈' },
  { id: 'sensoryFriendly', label: 'Sensory Friendly', icon: '🔇' },
  { id: 'quietSpaceAvailable', label: 'Quiet Space', icon: '🤫' },
];

export default function CuratedSpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  // Load curated spaces on mount
  useEffect(() => {
    loadCuratedSpaces();
  }, []);

  const loadCuratedSpaces = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load top spaces from all categories
      const allSpaces: Space[] = [];
      
      for (const category of categories) {
        if (category.id === 'all') continue;
        
        try {
          const response = await fetch('/api/discovery/search-fast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: category.query,
              location: 'mumbai',
              limit: 20
            })
          });
          
          const data = await response.json();
          if (data.businesses && data.businesses.length > 0) {
            // Take top 3-4 from each category
            allSpaces.push(...data.businesses.slice(0, 4));
          }
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (err) {
          console.error(`Error loading ${category.name}:`, err);
        }
      }
      
      // Remove duplicates and sort by rating
      const uniqueSpaces = Array.from(
        new Map(allSpaces.map(s => [s.placeId, s])).values()
      ).sort((a, b) => (b.rating || 0) - (a.rating || 0));
      
      // Take top 20 overall
      setSpaces(uniqueSpaces.slice(0, 20));
      
    } catch (err: any) {
      console.error('Error loading spaces:', err);
      setError('Failed to load spaces. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Filter spaces based on selected criteria
  const filteredSpaces = spaces.filter(space => {
    // City filter
    if (selectedCity !== 'all' && space.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }
    
    // Category filter (check if space category matches)
    if (selectedCategory !== 'all') {
      const categoryQuery = categories.find(c => c.id === selectedCategory)?.query || '';
      if (categoryQuery && !space.category?.toLowerCase().includes(categoryQuery.toLowerCase())) {
        return false;
      }
    }
    
    // Feature filters
    if (selectedFeatures.length > 0) {
      const hasAllFeatures = selectedFeatures.every(feature => 
        space[feature as keyof Space] === true
      );
      if (!hasAllFeatures) return false;
    }
    
    // Rating filter
    if (space.rating < minRating) {
      return false;
    }
    
    // Search query
    if (searchQuery && !space.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !space.address.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  const toggleFeature = (featureId: string) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId) 
        ? prev.filter(f => f !== featureId)
        : [...prev, featureId]
    );
  };

  const clearFilters = () => {
    setSelectedCity('all');
    setSelectedCategory('all');
    setSelectedFeatures([]);
    setMinRating(0);
    setSearchQuery('');
  };

  const activeFiltersCount = 
    (selectedCity !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    selectedFeatures.length +
    (minRating > 0 ? 1 : 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16 px-4 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold mb-4">Curated Safe Spaces</h1>
          <p className="text-xl text-purple-100 mb-6">
            Top 20 cafes, restaurants, wellness centers & more - all verified for accessibility and inclusivity
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-900" />
              <input
                type="text"
                placeholder="Search by name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-purple-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters Toggle (Mobile) */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-lg shadow-md border-2 border-purple-200"
          >
            <span className="flex items-center gap-2 font-semibold text-gray-900">
              <Filter className="w-5 h-5" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="px-2 py-1 bg-purple-600 text-white text-xs rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </span>
            <span>{showFilters ? '▲' : '▼'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-purple-600 hover:text-purple-800 font-medium"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* City Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">City</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCity('all')}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      selectedCity === 'all'
                        ? 'bg-purple-100 text-purple-900 font-semibold'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    All Cities
                  </button>
                  {cities.map(city => (
                    <button
                      key={city}
                      onClick={() => setSelectedCity(city.toLowerCase())}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                        selectedCity === city.toLowerCase()
                          ? 'bg-purple-100 text-purple-900 font-semibold'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Category</h3>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                        selectedCategory === cat.id
                          ? 'bg-purple-100 text-purple-900 font-semibold'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Features Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Accessibility</h3>
                <div className="space-y-2">
                  {features.map(feature => (
                    <button
                      key={feature.id}
                      onClick={() => toggleFeature(feature.id)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                        selectedFeatures.includes(feature.id)
                          ? 'bg-green-100 text-green-900 font-semibold border-2 border-green-300'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{feature.icon}</span>
                      <span className="text-sm">{feature.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Minimum Rating</h3>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-full accent-purple-600"
                />
                <div className="flex justify-between text-sm text-gray-600 mt-2">
                  <span>Any</span>
                  <span className="font-semibold text-purple-600">
                    {minRating > 0 ? `${minRating}+ ⭐` : 'Any Rating'}
                  </span>
                  <span>5⭐</span>
                </div>
              </div>

              {/* Stats */}
              <div className="pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  <div className="flex justify-between mb-2">
                    <span>Total Spaces:</span>
                    <span className="font-bold text-gray-900">{spaces.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Showing:</span>
                    <span className="font-bold text-purple-600">{filteredSpaces.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
                  <p className="text-gray-600">Loading curated spaces...</p>
                  <p className="text-sm text-gray-900 mt-2">This may take 20-30 seconds</p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
                <p className="text-red-700 mb-4">{error}</p>
                <button
                  onClick={loadCuratedSpaces}
                  className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredSpaces.length === 0 && (
              <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No spaces found</h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or search query
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!loading && !error && filteredSpaces.length > 0 && (
              <>
                {/* Results Header */}
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {filteredSpaces.length} {filteredSpaces.length === 1 ? 'Space' : 'Spaces'} Found
                  </h2>
                  <p className="text-gray-600">
                    {activeFiltersCount > 0 ? 
                      `Filtered by ${activeFiltersCount} ${activeFiltersCount === 1 ? 'criteria' : 'criteria'}` :
                      'Showing all curated spaces, sorted by rating'}
                  </p>
                </div>

                {/* Space Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredSpaces.map((space) => (
                    <div
                      key={space.placeId}
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border-2 border-gray-100"
                    >
                      {/* Photo */}
                      {space.photos && space.photos.length > 0 && (
                        <div className="w-full h-48 bg-gray-200 relative">
                          <img
                            src={space.photos[0]}
                            alt={space.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          {space.openNow !== undefined && (
                            <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
                              space.openNow 
                                ? 'bg-green-500 text-white' 
                                : 'bg-gray-800 text-white'
                            }`}>
                              {space.openNow ? 'Open Now' : 'Closed'}
                            </span>
                          )}
                        </div>
                      )}
                      
                      <div className="p-6">
                        {/* Header */}
                        <div className="mb-4">
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {space.name}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{space.address}</span>
                          </div>
                        </div>

                        {/* Ratings */}
                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                          <div>
                            <div className="flex items-center gap-1">
                              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                              <span className="text-2xl font-bold text-gray-900">
                                {space.rating?.toFixed(1) || 'N/A'}
                              </span>
                            </div>
                            <div className="text-xs text-gray-900">
                              {space.userRatingsTotal || 0} reviews
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Safety Score</span>
                              <span className="text-sm font-bold text-purple-600">
                                {space.safetyScore}/100
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                                style={{ width: `${space.safetyScore}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Features */}
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-2">
                            {space.wheelchairAccessible && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                ♿ Accessible
                              </span>
                            )}
                            {space.lgbtqFriendly && (
                              <span className="px-2 py-1 bg-rainbow-100 text-purple-800 rounded-full text-xs font-medium">
                                🏳️‍🌈 LGBTQ+
                              </span>
                            )}
                            {space.sensoryFriendly && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                🔇 Sensory
                              </span>
                            )}
                            {space.quietSpaceAvailable && (
                              <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium">
                                🤫 Quiet
                              </span>
                            )}
                            {!space.wheelchairAccessible && !space.lgbtqFriendly && !space.sensoryFriendly && !space.quietSpaceAvailable && (
                              <span className="text-xs text-gray-900">
                                No specific features detected
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3">
                          {space.phone && (
                            <a
                              href={`tel:${space.phone}`}
                              className="flex-1 text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                            >
                              Call
                            </a>
                          )}
                          {space.website && (
                            <a
                              href={space.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 text-center px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm font-medium"
                            >
                              Website
                            </a>
                          )}
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${space.location.lat},${space.location.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
                          >
                            Directions
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
