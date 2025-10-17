'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  SlidersHorizontal,
  X,
  Bookmark,
  Grid,
  List as ListIcon,
  MapPin,
  Star,
  ChevronDown,
} from 'lucide-react';
import { SafeSpace, SpaceFilterState, SortOption } from '@/types/safeSpace';
import { SpaceCard } from '@/components/spaces/SpaceCard';
import { SpaceFilters } from '@/components/spaces/SpaceFilters';

// Mock search results
const MOCK_SEARCH_RESULTS: SafeSpace[] = [
  {
    id: 'space-001',
    name: 'Café Harmony',
    category: 'restaurant_cafe',
    description: 'A welcoming café focusing on accessibility and community.',
    photos: [
      {
        id: 'photo-001',
        url: '/images/spaces/cafe-harmony-1.jpg',
        thumbnailUrl: '/images/spaces/cafe-harmony-1-thumb.jpg',
        uploadedBy: 'user-001',
        uploadedAt: new Date('2024-01-01'),
        verified: true,
        verificationCount: 25,
      },
    ],
    address: {
      street: '123 Main Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90012',
      coordinates: { lat: 34.0522, lng: -118.2437 },
    },
    phone: '(555) 123-4567',
    website: 'https://cafeharmony.com',
    hours: {
      monday: { open: '08:00', close: '20:00', closed: false },
      tuesday: { open: '08:00', close: '20:00', closed: false },
      wednesday: { open: '08:00', close: '20:00', closed: false },
      thursday: { open: '08:00', close: '20:00', closed: false },
      friday: { open: '08:00', close: '22:00', closed: false },
      saturday: { open: '09:00', close: '22:00', closed: false },
      sunday: { open: '00:00', close: '00:00', closed: true },
    },
    ratings: {
      overall: 4.5,
      totalReviews: 156,
      breakdown: {
        accessibility: 4.8,
        staffBehavior: 4.7,
        cleanliness: 4.3,
        safetyFeeling: 4.6,
        inclusivity: 4.9,
        sensoryComfort: 4.2,
      },
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms'],
      inclusion: ['lgbtq_friendly', 'cultural_diverse_staff'],
      neurodiversity: ['quiet_environment', 'low_stimulation_areas'],
      safety: ['well_lit', 'security_presence'],
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      verifiedDate: new Date('2024-01-15'),
      ownerClaimed: true,
      certifications: ['ADA Compliant'],
    },
    priceRange: '$$',
    distance: 0.8,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-03-15'),
    submittedBy: 'user-001',
  },
  {
    id: 'space-002',
    name: 'Central Library',
    category: 'library_education',
    description: 'Modern public library with extensive accessibility features.',
    photos: [
      {
        id: 'photo-002',
        url: '/images/spaces/library-1.jpg',
        thumbnailUrl: '/images/spaces/library-1-thumb.jpg',
        uploadedBy: 'user-002',
        uploadedAt: new Date('2024-01-05'),
        verified: true,
        verificationCount: 30,
      },
    ],
    address: {
      street: '456 Library Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90013',
      coordinates: { lat: 34.0542, lng: -118.2457 },
    },
    phone: '(555) 987-6543',
    website: 'https://centrallibrary.org',
    hours: {
      monday: { open: '09:00', close: '21:00', closed: false },
      tuesday: { open: '09:00', close: '21:00', closed: false },
      wednesday: { open: '09:00', close: '21:00', closed: false },
      thursday: { open: '09:00', close: '21:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '10:00', close: '17:00', closed: false },
      sunday: { open: '00:00', close: '00:00', closed: true },
    },
    ratings: {
      overall: 4.8,
      totalReviews: 203,
      breakdown: {
        accessibility: 5.0,
        staffBehavior: 4.9,
        cleanliness: 4.7,
        safetyFeeling: 4.8,
        inclusivity: 4.9,
        sensoryComfort: 4.5,
      },
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'elevator_access', 'braille_signage'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities', 'multilingual_support'],
      neurodiversity: ['quiet_environment', 'sensory_friendly', 'clear_navigation'],
      safety: ['well_lit', 'security_presence', 'emergency_preparedness'],
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      verifiedDate: new Date('2024-01-10'),
      ownerClaimed: true,
      certifications: ['ADA Compliant', 'Autism Certified'],
    },
    priceRange: '$',
    distance: 1.2,
    createdAt: new Date('2023-05-15'),
    updatedAt: new Date('2024-03-20'),
    submittedBy: 'user-002',
  },
  {
    id: 'space-003',
    name: 'Green Park Recreation Center',
    category: 'park_outdoor',
    description: 'Accessible outdoor space with inclusive facilities.',
    photos: [
      {
        id: 'photo-003',
        url: '/images/spaces/park-1.jpg',
        thumbnailUrl: '/images/spaces/park-1-thumb.jpg',
        uploadedBy: 'user-003',
        uploadedAt: new Date('2024-01-10'),
        verified: true,
        verificationCount: 18,
      },
    ],
    address: {
      street: '789 Park Drive',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90014',
      coordinates: { lat: 34.0562, lng: -118.2477 },
    },
    phone: '(555) 456-7890',
    website: 'https://greenparkrec.com',
    hours: {
      monday: { open: '06:00', close: '22:00', closed: false },
      tuesday: { open: '06:00', close: '22:00', closed: false },
      wednesday: { open: '06:00', close: '22:00', closed: false },
      thursday: { open: '06:00', close: '22:00', closed: false },
      friday: { open: '06:00', close: '22:00', closed: false },
      saturday: { open: '06:00', close: '22:00', closed: false },
      sunday: { open: '06:00', close: '22:00', closed: false },
    },
    ratings: {
      overall: 4.3,
      totalReviews: 98,
      breakdown: {
        accessibility: 4.5,
        staffBehavior: 4.2,
        cleanliness: 4.0,
        safetyFeeling: 4.4,
        inclusivity: 4.6,
        sensoryComfort: 4.1,
      },
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'tactile_paths'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities'],
      neurodiversity: ['quiet_environment', 'clear_navigation'],
      safety: ['well_lit', 'emergency_preparedness'],
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      verifiedDate: new Date('2024-02-01'),
      ownerClaimed: false,
      certifications: [],
    },
    priceRange: '$',
    distance: 1.5,
    createdAt: new Date('2023-07-01'),
    updatedAt: new Date('2024-03-10'),
    submittedBy: 'user-003',
  },
];

// Sort options
const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'distance', label: 'Nearest First' },
  { value: 'newest', label: 'Recently Added' },
];

// Quick refine suggestions
const QUICK_REFINES = [
  { label: 'Wheelchair Accessible', features: ['wheelchair_ramp', 'accessible_restrooms'] },
  { label: 'Quiet Spaces', features: ['quiet_environment'] },
  { label: 'LGBTQ+ Friendly', features: ['lgbtq_friendly'] },
  { label: 'Sensory Friendly', features: ['sensory_friendly'] },
  { label: 'High Rated (4.5+)', minRating: 4.5 },
  { label: 'Community Verified', verifiedOnly: true },
];

export default function SearchResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [savedSpaces, setSavedSpaces] = useState<string[]>([]);
  
  // Parse filters from URL params
  const [filters, setFilters] = useState<SpaceFilterState>({
    radius: 10,
    categories: [],
    accessibility: [],
    inclusion: [],
    neurodiversity: [],
    safety: [],
    minRating: 0,
    verifiedOnly: false,
    ownerClaimedOnly: false,
    priceRange: [],
  });

  // Get search query from URL
  const searchQuery = searchParams.get('q') || '';
  
  // Apply filters and sorting
  const filteredResults = useMemo(() => {
    let results = [...MOCK_SEARCH_RESULTS];
    
    // Filter by minimum rating
    if (filters.minRating > 0) {
      results = results.filter(space => space.ratings.overall >= filters.minRating);
    }
    
    // Filter by verification
    if (filters.verifiedOnly) {
      results = results.filter(space => space.verification.communityVerified);
    }
    
    // Filter by categories
    if (filters.categories.length > 0) {
      results = results.filter(space => filters.categories.includes(space.category));
    }
    
    // Filter by features
    const hasAccessibilityFeatures = filters.accessibility.length > 0;
    const hasInclusionFeatures = filters.inclusion.length > 0;
    const hasNeurodiversityFeatures = filters.neurodiversity.length > 0;
    const hasSafetyFeatures = filters.safety.length > 0;
    
    if (hasAccessibilityFeatures || hasInclusionFeatures || hasNeurodiversityFeatures || hasSafetyFeatures) {
      results = results.filter(space => {
        const matchesAccessibility = !hasAccessibilityFeatures || 
          filters.accessibility.some(feature => space.features.accessibility.includes(feature));
        const matchesInclusion = !hasInclusionFeatures || 
          filters.inclusion.some(feature => space.features.inclusion.includes(feature));
        const matchesNeurodiversity = !hasNeurodiversityFeatures || 
          filters.neurodiversity.some(feature => space.features.neurodiversity.includes(feature));
        const matchesSafety = !hasSafetyFeatures || 
          filters.safety.some(feature => space.features.safety.includes(feature));
        
        return matchesAccessibility && matchesInclusion && matchesNeurodiversity && matchesSafety;
      });
    }
    
    // Sort results
    switch (sortBy) {
      case 'rating':
        results.sort((a, b) => b.ratings.overall - a.ratings.overall);
        break;
      case 'distance':
        results.sort((a, b) => (a.distance || 999) - (b.distance || 999));
        break;
      case 'newest':
        results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      default: // relevance
        // Keep default order
        break;
    }
    
    return results;
  }, [filters, sortBy]);

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.accessibility.length > 0) count += filters.accessibility.length;
    if (filters.inclusion.length > 0) count += filters.inclusion.length;
    if (filters.neurodiversity.length > 0) count += filters.neurodiversity.length;
    if (filters.safety.length > 0) count += filters.safety.length;
    if (filters.minRating > 0) count++;
    if (filters.verifiedOnly) count++;
    if (filters.ownerClaimedOnly) count++;
    return count;
  }, [filters]);

  // Get active filter chips
  const activeFilters = useMemo(() => {
    const chips: Array<{ label: string; onRemove: () => void }> = [];
    
    // Add feature filters
    [...filters.accessibility, ...filters.inclusion, ...filters.neurodiversity, ...filters.safety].forEach(feature => {
      chips.push({
        label: feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        onRemove: () => {
          setFilters(prev => ({
            ...prev,
            accessibility: prev.accessibility.filter(f => f !== feature),
            inclusion: prev.inclusion.filter(f => f !== feature),
            neurodiversity: prev.neurodiversity.filter(f => f !== feature),
            safety: prev.safety.filter(f => f !== feature),
          }));
        },
      });
    });
    
    // Add rating filter
    if (filters.minRating > 0) {
      chips.push({
        label: `${filters.minRating}+ Stars`,
        onRemove: () => setFilters(prev => ({ ...prev, minRating: 0 })),
      });
    }
    
    // Add verification filter
    if (filters.verifiedOnly) {
      chips.push({
        label: 'Community Verified',
        onRemove: () => setFilters(prev => ({ ...prev, verifiedOnly: false })),
      });
    }
    
    return chips;
  }, [filters]);

  const handleSaveSpace = (spaceId: string) => {
    setSavedSpaces(prev => 
      prev.includes(spaceId) 
        ? prev.filter(id => id !== spaceId)
        : [...prev, spaceId]
    );
  };

  const handleSaveSearch = () => {
    alert('Search saved! You can access it from your profile.');
    // TODO: Implement save search API call
  };

  const handleClearAllFilters = () => {
    setFilters({
      radius: 10,
      categories: [],
      accessibility: [],
      inclusion: [],
      neurodiversity: [],
      safety: [],
      minRating: 0,
      verifiedOnly: false,
      ownerClaimedOnly: false,
      priceRange: [],
    });
  };

  const handleQuickRefine = (refine: any) => {
    if (refine.features) {
      // Add features to filters
      setFilters(prev => ({
        ...prev,
        accessibility: [...new Set([...prev.accessibility, ...refine.features.filter((f: string) => 
          ['wheelchair_ramp', 'accessible_restrooms', 'elevator_access', 'braille_signage', 'audio_assistance', 'wide_aisles', 'automatic_doors', 'tactile_paths'].includes(f)
        )])],
        inclusion: [...new Set([...prev.inclusion, ...refine.features.filter((f: string) => 
          ['lgbtq_friendly', 'gender_neutral_facilities', 'cultural_diverse_staff', 'multilingual_support', 'religious_accommodations', 'racial_inclusion'].includes(f)
        )])],
        neurodiversity: [...new Set([...prev.neurodiversity, ...refine.features.filter((f: string) => 
          ['quiet_environment', 'sensory_friendly', 'low_stimulation_areas', 'clear_navigation', 'break_spaces', 'processing_time_support'].includes(f)
        )])],
        safety: [...new Set([...prev.safety, ...refine.features.filter((f: string) => 
          ['well_lit', 'security_presence', 'emergency_preparedness', 'staff_training', 'clean_facilities', 'crowd_management'].includes(f)
        )])],
      }));
    } else if (refine.minRating) {
      setFilters(prev => ({ ...prev, minRating: refine.minRating }));
    } else if (refine.verifiedOnly) {
      setFilters(prev => ({ ...prev, verifiedOnly: true }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/spaces" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {searchQuery ? `Search: "${searchQuery}"` : 'Search Results'}
              </h1>
            </div>
            <button
              onClick={handleSaveSearch}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Bookmark className="w-4 h-4" />
              <span className="hidden sm:inline">Save Search</span>
            </button>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-900">{filteredResults.length}</span> spaces found
              </p>
              {activeFilterCount > 0 && (
                <>
                  <span className="text-gray-900">•</span>
                  <p className="text-primary-blue font-medium">{activeFilterCount} active filters</p>
                </>
              )}
            </div>
            
            {/* View and Sort Controls */}
            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="hidden md:flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <Grid className="w-4 h-4 text-gray-700" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <ListIcon className="w-4 h-4 text-gray-700" />
                </button>
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="hidden sm:inline text-sm font-medium text-gray-700">
                    {SORT_OPTIONS.find(opt => opt.value === sortBy)?.label}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </button>
                
                {showSortDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowSortDropdown(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                      {SORT_OPTIONS.map(option => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSortBy(option.value);
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg ${
                            sortBy === option.value ? 'bg-blue-50 text-primary-blue font-medium' : 'text-gray-700'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors relative"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((filter, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-primary-blue rounded-full text-sm"
                >
                  <span>{filter.label}</span>
                  <button
                    onClick={filter.onRemove}
                    className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <button
                onClick={handleClearAllFilters}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-4">
              <h3 className="font-semibold text-gray-900 mb-4">Refine Results</h3>
              
              {/* Quick Refines */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Quick Filters</h4>
                <div className="space-y-2">
                  {QUICK_REFINES.map((refine, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickRefine(refine)}
                      className="w-full text-left px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-blue transition-colors"
                    >
                      {refine.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <SpaceFilters
                filters={filters}
                onFiltersChange={setFilters}
                variant="sidebar"
                resultCount={filteredResults.length}
              />
            </div>
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-3">
            {filteredResults.length === 0 ? (
              <div className="text-center py-16">
                <MapPin className="w-16 h-16 text-gray-900 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No spaces found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or search criteria</p>
                <button
                  onClick={handleClearAllFilters}
                  className="px-6 py-2 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-4'}>
                {filteredResults.map(space => (
                  <SpaceCard
                    key={space.id}
                    space={space}
                    isSaved={savedSpaces.includes(space.id)}
                    onSave={() => handleSaveSpace(space.id)}
                  />
                ))}
              </div>
            )}

            {/* Pagination (placeholder) */}
            {filteredResults.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700">
                  Previous
                </button>
                <button className="px-4 py-2 bg-primary-blue text-white rounded-lg">1</button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700">
                  2
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700">
                  3
                </button>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700">
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden">
          <div className="absolute inset-x-0 bottom-0 bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-4">
              <SpaceFilters
                filters={filters}
                onFiltersChange={setFilters}
                onClose={() => setShowFilters(false)}
                variant="modal"
                resultCount={filteredResults.length}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
