/**
 * Location Services for Space Filtering
 * GPS detection, distance calculations, city boundary detection
 */

import { LocationFilter } from '@/types/filters';

// ==================== City Boundaries ====================

interface CityBoundary {
  name: string;
  center: { latitude: number; longitude: number };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  majorAreas: string[];
}

export const CITY_BOUNDARIES: Record<string, CityBoundary> = {
  pune: {
    name: 'Pune',
    center: { latitude: 18.5204, longitude: 73.8567 },
    bounds: {
      north: 18.6298,
      south: 18.4088,
      east: 73.9787,
      west: 73.7349,
    },
    majorAreas: [
      'Koregaon Park',
      'Viman Nagar',
      'Kothrud',
      'Shivajinagar',
      'Camp',
      'Deccan',
      'Aundh',
      'Baner',
      'Hinjewadi',
      'Kharadi',
      'Wakad',
      'Pimpri',
      'Chinchwad',
    ],
  },
  mumbai: {
    name: 'Mumbai',
    center: { latitude: 19.0760, longitude: 72.8777 },
    bounds: {
      north: 19.2695,
      south: 18.8933,
      east: 72.9789,
      west: 72.7763,
    },
    majorAreas: [
      'Andheri',
      'Bandra',
      'Juhu',
      'Powai',
      'Lower Parel',
      'Colaba',
      'Fort',
      'Dadar',
      'Malad',
      'Goregaon',
      'Borivali',
      'Worli',
      'Thane',
    ],
  },
  delhi: {
    name: 'Delhi',
    center: { latitude: 28.7041, longitude: 77.1025 },
    bounds: {
      north: 28.8833,
      south: 28.4041,
      east: 77.3468,
      west: 76.8389,
    },
    majorAreas: [
      'Connaught Place',
      'Saket',
      'Nehru Place',
      'Hauz Khas',
      'Greater Kailash',
      'Dwarka',
      'Rohini',
      'Karol Bagh',
      'Lajpat Nagar',
    ],
  },
  bangalore: {
    name: 'Bangalore',
    center: { latitude: 12.9716, longitude: 77.5946 },
    bounds: {
      north: 13.1396,
      south: 12.7342,
      east: 77.7858,
      west: 77.4601,
    },
    majorAreas: [
      'Indiranagar',
      'Koramangala',
      'Whitefield',
      'Electronic City',
      'HSR Layout',
      'Jayanagar',
      'Malleshwaram',
      'Yeshwanthpur',
    ],
  },
  chennai: {
    name: 'Chennai',
    center: { latitude: 13.0827, longitude: 80.2707 },
    bounds: {
      north: 13.2118,
      south: 12.8348,
      east: 80.2963,
      west: 80.1395,
    },
    majorAreas: [
      'T Nagar',
      'Anna Nagar',
      'Adyar',
      'Velachery',
      'OMR',
      'Mylapore',
      'Guindy',
    ],
  },
};

// ==================== Haversine Distance Calculation ====================

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// ==================== GPS Location Detection ====================

export interface LocationResult {
  success: boolean;
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number; // in meters
  };
  city?: string;
  error?: string;
  permissionDenied?: boolean;
}

/**
 * Get user's current location using browser Geolocation API
 */
export async function getUserLocation(): Promise<LocationResult> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        success: false,
        error: 'Geolocation is not supported by your browser',
      });
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000, // Cache for 1 minute
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        const city = detectCity(location.latitude, location.longitude);

        resolve({
          success: true,
          location,
          city,
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        let permissionDenied = false;

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions.';
            permissionDenied = true;
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }

        resolve({
          success: false,
          error: errorMessage,
          permissionDenied,
        });
      },
      options
    );
  });
}

// ==================== City Detection ====================

/**
 * Detect which city the coordinates fall within
 */
export function detectCity(latitude: number, longitude: number): string | undefined {
  for (const [cityKey, city] of Object.entries(CITY_BOUNDARIES)) {
    if (
      latitude >= city.bounds.south &&
      latitude <= city.bounds.north &&
      longitude >= city.bounds.west &&
      longitude <= city.bounds.east
    ) {
      return cityKey;
    }
  }
  return undefined;
}

/**
 * Check if coordinates are within city boundaries
 */
export function isWithinCity(
  latitude: number,
  longitude: number,
  city: string
): boolean {
  const cityBounds = CITY_BOUNDARIES[city];
  if (!cityBounds) return false;

  return (
    latitude >= cityBounds.bounds.south &&
    latitude <= cityBounds.bounds.north &&
    longitude >= cityBounds.bounds.west &&
    longitude <= cityBounds.bounds.east
  );
}

// ==================== Distance-Based Filtering ====================

/**
 * Check if a location is within specified distance from user location
 */
export function isWithinDistance(
  userLat: number,
  userLon: number,
  spaceLat: number,
  spaceLon: number,
  maxDistance: number // in km
): boolean {
  const distance = calculateDistance(userLat, userLon, spaceLat, spaceLon);
  return distance <= maxDistance;
}

// ==================== Travel Time Estimation ====================

export interface TravelTimeEstimate {
  walking?: number; // minutes
  driving?: number; // minutes
  transit?: number; // minutes
}

/**
 * Estimate travel time based on distance
 * Note: This is a basic estimation. For accurate travel times,
 * integrate with Google Distance Matrix API
 */
export function estimateTravelTime(distanceKm: number): TravelTimeEstimate {
  // Average speeds (km/h)
  const walkingSpeed = 5; // 5 km/h
  const drivingSpeed = 30; // 30 km/h (accounting for city traffic)
  const transitSpeed = 25; // 25 km/h (accounting for stops)

  return {
    walking: Math.ceil((distanceKm / walkingSpeed) * 60),
    driving: Math.ceil((distanceKm / drivingSpeed) * 60),
    transit: Math.ceil((distanceKm / transitSpeed) * 60),
  };
}

/**
 * Get travel time using Google Distance Matrix API
 * Requires GOOGLE_MAPS_API_KEY environment variable
 */
export async function getAccurateTravelTime(
  originLat: number,
  originLon: number,
  destLat: number,
  destLon: number,
  mode: 'walking' | 'driving' | 'transit' = 'driving'
): Promise<number | null> {
  try {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.warn('Google Maps API key not configured');
      return null;
    }

    const origin = `${originLat},${originLon}`;
    const destination = `${destLat},${destLon}`;

    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin}&destinations=${destination}&mode=${mode}&key=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === 'OK' && data.rows[0]?.elements[0]?.status === 'OK') {
      const duration = data.rows[0].elements[0].duration.value; // in seconds
      return Math.ceil(duration / 60); // convert to minutes
    }

    return null;
  } catch (error) {
    console.error('Error fetching travel time:', error);
    return null;
  }
}

// ==================== Location Accuracy ====================

export type LocationAccuracy = 'high' | 'medium' | 'low';

/**
 * Determine location accuracy level based on accuracy in meters
 */
export function getLocationAccuracy(accuracyMeters: number): LocationAccuracy {
  if (accuracyMeters <= 50) return 'high';
  if (accuracyMeters <= 200) return 'medium';
  return 'low';
}

// ==================== IP-Based Location (Fallback) ====================

export interface IPLocationResult {
  success: boolean;
  city?: string;
  latitude?: number;
  longitude?: number;
  error?: string;
}

/**
 * Get approximate location from IP address (fallback when GPS denied)
 * Uses ipapi.co free tier (1000 requests/day)
 */
export async function getLocationFromIP(): Promise<IPLocationResult> {
  try {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();

    if (data.error) {
      return {
        success: false,
        error: 'Unable to detect location from IP',
      };
    }

    // Map city names to our supported cities
    const cityMap: Record<string, string> = {
      'Pune': 'pune',
      'Mumbai': 'mumbai',
      'Bombay': 'mumbai',
      'Delhi': 'delhi',
      'New Delhi': 'delhi',
      'Bangalore': 'bangalore',
      'Bengaluru': 'bangalore',
      'Chennai': 'chennai',
      'Madras': 'chennai',
    };

    const detectedCity = cityMap[data.city] || undefined;

    return {
      success: true,
      city: detectedCity,
      latitude: data.latitude,
      longitude: data.longitude,
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch IP location',
    };
  }
}

// ==================== Location Permissions ====================

export interface LocationPermission {
  state: 'granted' | 'denied' | 'prompt' | 'unsupported';
}

/**
 * Check location permission status
 */
export async function checkLocationPermission(): Promise<LocationPermission> {
  if (!navigator.permissions) {
    return { state: 'unsupported' };
  }

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return { state: result.state as 'granted' | 'denied' | 'prompt' };
  } catch (error) {
    return { state: 'unsupported' };
  }
}

// ==================== Continuous Location Tracking ====================

export interface LocationWatcher {
  start: () => void;
  stop: () => void;
  getCurrentLocation: () => LocationResult | null;
}

/**
 * Create a location watcher for continuous location updates
 * Use with caution - battery intensive
 */
export function createLocationWatcher(
  onLocationUpdate: (location: LocationResult) => void,
  options?: PositionOptions
): LocationWatcher {
  let watchId: number | null = null;
  let currentLocation: LocationResult | null = null;

  const defaultOptions: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 30000, // Update every 30 seconds max
  };

  const watchOptions = { ...defaultOptions, ...options };

  return {
    start() {
      if (!navigator.geolocation || watchId !== null) return;

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          };

          const city = detectCity(location.latitude, location.longitude);

          const result: LocationResult = {
            success: true,
            location,
            city,
          };

          currentLocation = result;
          onLocationUpdate(result);
        },
        (error) => {
          const result: LocationResult = {
            success: false,
            error: error.message,
            permissionDenied: error.code === error.PERMISSION_DENIED,
          };

          currentLocation = result;
          onLocationUpdate(result);
        },
        watchOptions
      );
    },

    stop() {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
    },

    getCurrentLocation() {
      return currentLocation;
    },
  };
}

// ==================== Exports ====================

export const LocationService = {
  getUserLocation,
  calculateDistance,
  detectCity,
  isWithinCity,
  isWithinDistance,
  estimateTravelTime,
  getAccurateTravelTime,
  getLocationAccuracy,
  getLocationFromIP,
  checkLocationPermission,
  createLocationWatcher,
  CITY_BOUNDARIES,
};
