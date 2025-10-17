'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow, MarkerClusterer } from '@react-google-maps/api';
import { MapPin, Star, X, Navigation as NavigationIcon, List, Map as MapIcon, SlidersHorizontal, Loader2 } from 'lucide-react';
import { SafeSpace, SpaceFilterState } from '@/types/safeSpace';
import { DEFAULT_FILTERS, getMarkerColor } from '@/lib/constants/safeSpaces';
import { SpaceCard } from '@/components/spaces/SpaceCard';
import { SpaceFilters } from '@/components/spaces/SpaceFilters';
import Link from 'next/link';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 34.0522,
  lng: -118.2437
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: true,
  fullscreenControl: true,
};

// Mock spaces data
const MOCK_SPACES: SafeSpace[] = [
  {
    id: '1',
    name: 'Café Harmony',
    description: 'A welcoming space for all',
    category: 'restaurant_cafe',
    address: {
      street: '123 Main Street',
      city: 'Downtown',
      state: 'CA',
      zipCode: '90210',
      coordinates: { lat: 34.0522, lng: -118.2437 }
    },
    phone: '(555) 123-4567',
    website: 'https://example.com',
    hours: {
      monday: { open: '07:00', close: '21:00' },
      tuesday: { open: '07:00', close: '21:00' },
      wednesday: { open: '07:00', close: '21:00' },
      thursday: { open: '07:00', close: '21:00' },
      friday: { open: '07:00', close: '21:00' },
      saturday: { open: '08:00', close: '22:00' },
      sunday: { open: '08:00', close: '22:00' }
    },
    priceRange: '$$',
    photos: [],
    ratings: {
      overall: 4.2,
      totalReviews: 124,
      breakdown: {
        accessibility: 4.5,
        staffBehavior: 4.3,
        cleanliness: 4.2,
        safetyFeeling: 4.6,
        inclusivity: 4.4,
        sensoryComfort: 4.1
      }
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms'],
      inclusion: ['lgbtq_friendly', 'gender_neutral_facilities'],
      neurodiversity: ['quiet_environment', 'sensory_friendly'],
      safety: ['well_lit', 'clean_facilities']
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      ownerClaimed: true,
      certifications: ['Accessibility Champion']
    },
    distance: 1.2,
    createdAt: new Date(),
    updatedAt: new Date(),
    submittedBy: 'user123'
  },
  {
    id: '2',
    name: 'Central Library',
    description: 'Quiet study spaces and accessible facilities',
    category: 'library_education',
    address: {
      street: '456 Oak Avenue',
      city: 'Downtown',
      state: 'CA',
      zipCode: '90210',
      coordinates: { lat: 34.0542, lng: -118.2457 }
    },
    phone: '(555) 234-5678',
    website: 'https://example.com',
    hours: {
      monday: { open: '09:00', close: '20:00' },
      tuesday: { open: '09:00', close: '20:00' },
      wednesday: { open: '09:00', close: '20:00' },
      thursday: { open: '09:00', close: '20:00' },
      friday: { open: '09:00', close: '18:00' },
      saturday: { open: '10:00', close: '17:00' },
      sunday: { open: '00:00', close: '00:00', closed: true }
    },
    priceRange: '$',
    photos: [],
    ratings: {
      overall: 4.7,
      totalReviews: 89,
      breakdown: {
        accessibility: 4.8,
        staffBehavior: 4.6,
        cleanliness: 4.7,
        safetyFeeling: 4.9,
        inclusivity: 4.6,
        sensoryComfort: 4.8
      }
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'elevator_access'],
      inclusion: ['lgbtq_friendly', 'multilingual_support'],
      neurodiversity: ['quiet_environment', 'low_stimulation_areas', 'clear_navigation'],
      safety: ['well_lit', 'security_presence', 'clean_facilities']
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      ownerClaimed: true,
      certifications: ['Accessibility Champion', 'Community Verified Excellence']
    },
    distance: 0.8,
    createdAt: new Date(),
    updatedAt: new Date(),
    submittedBy: 'user456'
  }
];

interface MapViewProps {
  initialView?: 'map' | 'list';
}

export function MapView({ initialView = 'map' }: MapViewProps) {
  const [viewMode, setViewMode] = useState<'map' | 'list'>(initialView);
  const [filters, setFilters] = useState<SpaceFilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<SafeSpace | null>(null);
  const [userLocation, setUserLocation] = useState(defaultCenter);
  const [mapRef, setMapRef] = useState<google.maps.Map | null>(null);
  
  // API state
  const [spaces, setSpaces] = useState<SafeSpace[]>(MOCK_SPACES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places']
  });

  // Fetch spaces from API
  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams();
        params.set('limit', '100'); // Get more spaces for map view
        
        if (filters.categories.length > 0) {
          params.set('category', filters.categories[0]);
        }
        
        // Use a default minimum rating if filters are active
        if (filters.categories.length > 0) {
          params.set('minRating', '3.0');
        }
        
        const response = await fetch(`/api/spaces?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to load spaces');
        }
        
        const data = await response.json();
        
        // Filter out spaces without coordinates
        const validSpaces = (data.spaces || []).filter((space: any) => 
          space.coordinates || space.address?.coordinates
        );
        
        setSpaces(validSpaces.length > 0 ? validSpaces : MOCK_SPACES);
      } catch (err) {
        console.error('Error fetching spaces for map:', err);
        setError(err instanceof Error ? err.message : 'Failed to load spaces');
        // Fallback to mock data
        setSpaces(MOCK_SPACES);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSpaces();
  }, [filters.categories]);

  // Get user location
  const getUserLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(pos);
          if (mapRef) {
            mapRef.panTo(pos);
          }
        },
        () => {
          console.log('Error getting location');
        }
      );
    }
  }, [mapRef]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMapRef(map);
  }, []);

  const handleMarkerClick = (space: SafeSpace) => {
    setSelectedSpace(space);
    if (mapRef) {
      mapRef.panTo(space.address.coordinates);
    }
  };

  const handleGetDirections = (space: SafeSpace) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${space.address.coordinates.lat},${space.address.coordinates.lng}`;
    window.open(url, '_blank');
  };

  // Custom marker icon based on rating
  const getMarkerIcon = (rating: number) => {
    const color = getMarkerColor(rating);
    return {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: color,
      fillOpacity: 1,
      strokeColor: '#ffffff',
      strokeWeight: 2,
      scale: 10,
    };
  };

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 font-semibold mb-2">Error loading maps</p>
          <p className="text-gray-600">Please check your internet connection</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Safe Spaces Map</h1>
        
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('map')}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                viewMode === 'map'
                  ? 'bg-white text-primary-blue shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MapIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-primary-blue shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span className="hidden sm:inline">Filters</span>
          </button>

          {/* My Location Button */}
          <button
            onClick={getUserLocation}
            className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            title="Center on my location"
          >
            <NavigationIcon className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Filter Sidebar (Desktop) */}
        <div className="hidden lg:block w-80 border-r bg-white overflow-y-auto">
          <SpaceFilters
            filters={filters}
            onFiltersChange={setFilters}
            variant="sidebar"
          />
        </div>

        {/* Map or List View */}
        <div className="flex-1 relative">
          {viewMode === 'map' ? (
            <>
              {/* Google Map */}
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                zoom={14}
                center={userLocation}
                options={mapOptions}
                onLoad={onMapLoad}
              >
                {/* User Location Marker */}
                <Marker
                  position={userLocation}
                  icon={{
                    path: google.maps.SymbolPath.CIRCLE,
                    fillColor: '#3B82F6',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 3,
                    scale: 8,
                  }}
                  title="Your Location"
                />

                {/* Space Markers */}
                {spaces.map((space) => (
                  <Marker
                    key={space.id}
                    position={space.address.coordinates}
                    onClick={() => handleMarkerClick(space)}
                    icon={getMarkerIcon(space.ratings.overall)}
                    title={space.name}
                  />
                ))}

                {/* Info Window for Selected Space */}
                {selectedSpace && (
                  <InfoWindow
                    position={selectedSpace.address.coordinates}
                    onCloseClick={() => setSelectedSpace(null)}
                  >
                    <div className="max-w-sm">
                      <h3 className="font-bold text-gray-900 mb-1">{selectedSpace.name}</h3>
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span className="font-semibold">{selectedSpace.ratings.overall.toFixed(1)}</span>
                        <span className="text-sm text-gray-600">
                          ({selectedSpace.ratings.totalReviews} reviews)
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{selectedSpace.description}</p>
                      <div className="flex gap-2">
                        <Link
                          href={`/spaces/${selectedSpace.id}`}
                          className="flex-1 text-center bg-primary-blue text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-600"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleGetDirections(selectedSpace)}
                          className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
                        >
                          <NavigationIcon className="w-4 h-4" />
                          Directions
                        </button>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>

              {/* Map Legend */}
              <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
                <h4 className="font-semibold text-gray-900 mb-3">Rating Legend</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-primary-green"></div>
                    <span className="text-sm text-gray-700">4.0+ (Excellent)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-caution-orange"></div>
                    <span className="text-sm text-gray-700">3.0-3.9 (Good)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-support-red"></div>
                    <span className="text-sm text-gray-700">Below 3.0 (Fair)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-primary-blue"></div>
                    <span className="text-sm text-gray-700">Your Location</span>
                  </div>
                </div>
              </div>

              {/* Results Count */}
              <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg px-4 py-2">
                <p className="text-sm font-medium text-gray-900">
                  {loading ? 'Loading...' : `${spaces.length} spaces found`}
                </p>
              </div>
            </>
          ) : (
            /* List View */
            <div className="h-full overflow-y-auto p-4 sm:p-6">
              <div className="max-w-4xl mx-auto space-y-6">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                    <p className="text-lg text-gray-600">Loading spaces...</p>
                  </div>
                ) : error ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                    <p className="text-lg text-yellow-800 mb-2">⚠️ Could not connect to database</p>
                    <p className="text-gray-600 text-sm">Showing example data for demonstration</p>
                  </div>
                ) : (
                  <>
                    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
                      <p className="text-gray-600">
                        Showing <span className="font-semibold">{spaces.length}</span> spaces
                      </p>
                    </div>
                    
                    {spaces.map((space) => (
                      <SpaceCard
                        key={space.id}
                        space={space}
                        onGetDirections={() => handleGetDirections(space)}
                      />
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/50 z-50 lg:hidden">
          <div className="absolute inset-x-0 bottom-0 top-20">
            <SpaceFilters
              filters={filters}
              onFiltersChange={setFilters}
              onClose={() => setShowFilters(false)}
              variant="modal"
              resultCount={spaces.length}
            />
          </div>
        </div>
      )}
    </div>
  );
}
