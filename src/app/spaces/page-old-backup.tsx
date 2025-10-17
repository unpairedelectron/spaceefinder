'use client';

import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Plus, TrendingUp, Award, Users, Grid3x3, List, ChevronDown, Loader2, MapPin, Star, Filter } from 'lucide-react';
import Link from 'next/link';

type ViewMode = 'grid' | 'list';
type SortOption = 'rating' | 'safetyScore' | 'reviews';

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
  { id: 'all', name: 'All Spaces', icon: '🏢' },
  { id: 'cafe', name: 'Cafes', icon: '☕' },
  { id: 'restaurant', name: 'Restaurants', icon: '🍽️' },
  { id: 'park', name: 'Parks & Gardens', icon: '🌳' },
  { id: 'library', name: 'Libraries', icon: '📚' },
  { id: 'spa', name: 'Wellness & Spa', icon: '🧘' },
  { id: 'gym', name: 'Fitness Centers', icon: '💪' },
];

const cities = ['Mumbai', 'Pune'];

const features = [
  { id: 'wheelchairAccessible', label: 'Wheelchair Accessible', icon: '♿' },
  { id: 'lgbtqFriendly', label: 'LGBTQ+ Friendly', icon: '🏳️‍🌈' },
  { id: 'sensoryFriendly', label: 'Sensory Friendly', icon: '🔇' },
  { id: 'quietSpaceAvailable', label: 'Quiet Space', icon: '🤫' },
];

export default function SpacesPage() {
  const [filters, setFilters] = useState<SpaceFilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [spaces, setSpaces] = useState<SafeSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch spaces from API
  useEffect(() => {
    const fetchSpaces = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (filters.categories.length > 0) params.set('category', filters.categories[0]);
        
        // Add min rating filter (use 4.0 as default filter if any filters are active)
        if (filters.categories.length > 0 || searchQuery) {
          params.set('minRating', '3.0');
        }
        
        params.set('limit', '20');
        params.set('page', '1');
        
        const response = await fetch(`/api/spaces?${params.toString()}`);
        if (!response.ok) {
          throw new Error('Failed to fetch spaces');
        }
        
        const data = await response.json();
        setSpaces(data.spaces || []);
        setTotalCount(data.pagination?.total || 0);
      } catch (err) {
        console.error('Error fetching spaces:', err);
        setError(err instanceof Error ? err.message : 'Failed to load spaces');
        // Keep mock data as fallback
        setSpaces(MOCK_SPACES);
        setTotalCount(MOCK_SPACES.length);
      } finally {
        setLoading(false);
      }
    };

    fetchSpaces();
  }, [searchQuery, filters]);

  const handleFilterChange = (newFilters: SpaceFilterState) => {
    setFilters(newFilters);
  };

  const sortOptions = [
    { value: 'relevance', label: 'Most Relevant' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'distance', label: 'Nearest First' },
    { value: 'newest', label: 'Recently Added' },
    { value: 'reviews', label: 'Most Reviewed' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-primary-blue via-primary-purple to-primary-green text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Find Community-Verified Safe Spaces Around You
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8">
              Restaurants, parks, cafes rated for accessibility and inclusivity by people like you
            </p>
            
            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-xl p-2 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-3 px-4 min-h-[48px]">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search for spaces, features, or locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 text-gray-900 placeholder-gray-500 focus:outline-none text-sm sm:text-base"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowFilters(true)}
                  className="flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium min-h-[48px] text-sm sm:text-base"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  <span className="hidden sm:inline">Filters</span>
                </button>
                <button className="flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium min-h-[48px] text-sm sm:text-base shadow-lg hover:shadow-xl">
                  <Search className="w-5 h-5" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters (Desktop) */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-4 bg-white rounded-lg shadow-md overflow-hidden">
              <SpaceFilters
                filters={filters}
                onFiltersChange={handleFilterChange}
                variant="sidebar"
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {/* Quick Stats Bar */}
            <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600">1,234+</div>
                  <div className="text-xs sm:text-sm text-gray-600">Safe Spaces</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-green-600">8,901+</div>
                  <div className="text-xs sm:text-sm text-gray-600">Reviews</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-600">95%</div>
                  <div className="text-xs sm:text-sm text-gray-600">Satisfaction</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">24/7</div>
                  <div className="text-xs sm:text-sm text-gray-600">Community</div>
                </div>
              </div>
            </div>

            {/* View Controls */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-semibold text-gray-900 text-base sm:text-lg">
                  {totalCount.toLocaleString()}
                </span>
                <span>spaces found</span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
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
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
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
                    aria-label="Grid view"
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
                    aria-label="List view"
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
                <p className="text-lg text-gray-600">Loading spaces...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12 bg-yellow-50 rounded-lg p-6 mb-8">
                <p className="text-lg text-yellow-800 mb-2">⚠️ Could not connect to database</p>
                <p className="text-gray-600 text-sm">Showing example data for demonstration</p>
              </div>
            ) : spaces.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg p-6 mb-8">
                <p className="text-xl text-gray-600 mb-4">No spaces found matching your criteria</p>
                <button
                  onClick={() => {
                    setFilters(DEFAULT_FILTERS);
                    setSearchQuery('');
                  }}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear filters and try again
                </button>
              </div>
            ) : null}

            {/* Featured Spaces Section */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Featured Spaces</h2>
                <Link
                  href="/spaces/featured"
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm sm:text-base transition-colors"
                >
                  View All →
                </Link>
              </div>
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6'
                  : 'space-y-4'
              }>
                {spaces.slice(0, 6).map((space) => (
                  <SpaceCard key={space.id} space={space} variant={viewMode === 'list' ? 'full' : 'compact'} />
                ))}
              </div>
            </section>

            {/* Recently Added Section */}
            <section className="mb-8">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Recently Added Spaces</h2>
                <Link
                  href="/spaces/recent"
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm sm:text-base transition-colors"
                >
                  View All →
                </Link>
              </div>
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6'
                  : 'space-y-4'
              }>
                {spaces.slice(0, 6).map((space) => (
                  <SpaceCard key={space.id} space={space} variant={viewMode === 'list' ? 'full' : 'compact'} />
                ))}
              </div>
            </section>

            {/* Community Highlights */}
            <section className="mb-8">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Community Highlights</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <HighlightCard
                  icon={<TrendingUp className="w-8 h-8 md:w-10 md:h-10 text-green-600" />}
                  title="Most Improved Accessibility"
                  description="Spaces that have made significant improvements"
                  link="/spaces/highlights/improved"
                />
                <HighlightCard
                  icon={<Award className="w-8 h-8 md:w-10 md:h-10 text-purple-600" />}
                  title="Top Rated for LGBTQ+ Safety"
                  description="Highest rated inclusive spaces in your area"
                  link="/spaces/highlights/lgbtq"
                />
                <HighlightCard
                  icon={<Users className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />}
                  title="Best Sensory-Friendly Spaces"
                  description="Perfect for neurodivergent individuals"
                  link="/spaces/highlights/sensory"
                />
              </div>
            </section>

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

      {/* Mobile Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/50 z-50 lg:hidden">
          <div className="absolute inset-x-0 bottom-0 top-20">
            <SpaceFilters
              filters={filters}
              onFiltersChange={handleFilterChange}
              onClose={() => setShowFilters(false)}
              variant="modal"
              resultCount={MOCK_SPACES.length}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Highlight Card Component
interface HighlightCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  link: string;
}

function HighlightCard({ icon, title, description, link }: HighlightCardProps) {
  return (
    <Link
      href={link}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 hover:shadow-lg hover:border-gray-300 transition-all duration-300 group"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors leading-tight">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-3">{description}</p>
      <div className="text-blue-600 font-medium text-sm sm:text-base flex items-center gap-1">
        <span>Explore</span>
        <span>→</span>
      </div>
    </Link>
  );
}
