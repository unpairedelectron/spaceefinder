import { UserLocation } from '@/hooks/useGeolocation';

export interface Space {
  id: string;
  name: string;
  address: {
    street?: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  category: string[];
  rating?: number;
  reviewCount?: number;
  description?: string;
  images?: string[];
  accessibility?: string[];
  amenities?: string[];
  distance?: number; // in kilometers
}

export interface SearchFilters {
  city?: string;
  state?: string;
  maxDistance?: number; // in kilometers
  category?: string[];
  minRating?: number;
  accessibility?: string[];
  amenities?: string[];
}

// Calculate distance between two coordinates using Haversine formula
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

// Get spaces near user location
export async function searchNearbySpaces(
  userLocation: UserLocation,
  filters: SearchFilters = {}
): Promise<Space[]> {
  try {
    const params = new URLSearchParams();

    // Add location parameters
    params.append('lat', userLocation.latitude.toString());
    params.append('lng', userLocation.longitude.toString());

    if (userLocation.city) {
      params.append('city', userLocation.city);
    }

    // Add filters
    if (filters.maxDistance) {
      params.append('maxDistance', filters.maxDistance.toString());
    } else {
      params.append('maxDistance', '50'); // Default 50km radius
    }

    if (filters.category && filters.category.length > 0) {
      params.append('category', filters.category.join(','));
    }

    if (filters.minRating) {
      params.append('minRating', filters.minRating.toString());
    }

    if (filters.accessibility && filters.accessibility.length > 0) {
      params.append('accessibility', filters.accessibility.join(','));
    }

    if (filters.amenities && filters.amenities.length > 0) {
      params.append('amenities', filters.amenities.join(','));
    }

    const response = await fetch(`/api/spaces/nearby?${params.toString()}`);

    if (!response.ok) {
      throw new Error('Failed to fetch nearby spaces');
    }

    const data = await response.json();

    // Calculate distances and sort by proximity
    const spacesWithDistance = data.spaces.map((space: Space) => ({
      ...space,
      distance: calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        space.address.coordinates.lat,
        space.address.coordinates.lng
      ),
    }));

    // Sort by distance (closest first)
    return spacesWithDistance.sort((a: Space, b: Space) => 
      (a.distance || 0) - (b.distance || 0)
    );
  } catch (error) {
    console.error('Error searching nearby spaces:', error);
    throw error;
  }
}

// Get popular spaces in user's city
export async function getPopularInCity(city: string): Promise<Space[]> {
  try {
    const response = await fetch(
      `/api/spaces/popular?city=${encodeURIComponent(city)}`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch popular spaces');
    }

    const data = await response.json();
    return data.spaces;
  } catch (error) {
    console.error('Error fetching popular spaces:', error);
    throw error;
  }
}

// Get location-based suggestions
export function getLocationSuggestions(location: UserLocation): string[] {
  const suggestions: string[] = [];

  if (location.city) {
    suggestions.push(`Safe spaces in ${location.city}`);
    suggestions.push(`${location.city} community centers`);
    suggestions.push(`Accessible places in ${location.city}`);
  }

  if (location.state) {
    suggestions.push(`Inclusive spaces in ${location.state}`);
  }

  suggestions.push('Nearby support groups');
  suggestions.push('Mental health resources near me');
  suggestions.push('LGBTQ+ friendly spaces nearby');

  return suggestions;
}

// Format distance for display
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  } else if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km away`;
  } else {
    return `${Math.round(distanceKm)}km away`;
  }
}

// Check if space is within radius
export function isWithinRadius(
  userLat: number,
  userLng: number,
  spaceLat: number,
  spaceLng: number,
  radiusKm: number
): boolean {
  const distance = calculateDistance(userLat, userLng, spaceLat, spaceLng);
  return distance <= radiusKm;
}
