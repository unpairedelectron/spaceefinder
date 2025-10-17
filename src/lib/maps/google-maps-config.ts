// Google Maps configuration and utilities

export interface GoogleMapsConfig {
  apiKey: string;
  libraries: string[];
  region?: string;
  language?: string;
}

export const googleMapsConfig: GoogleMapsConfig = {
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  libraries: ['places', 'geometry', 'directions'],
  region: 'US',
  language: 'en',
};

// Map styles for different contexts
export const mapStyles = {
  default: null,
  
  // Calming colors for anxiety-sensitive users
  anxietyFriendly: [
    {
      elementType: 'geometry',
      stylers: [{ color: '#f5f5f5' }],
    },
    {
      elementType: 'labels.icon',
      stylers: [{ visibility: 'off' }],
    },
    {
      elementType: 'labels.text.fill',
      stylers: [{ color: '#616161' }],
    },
    {
      elementType: 'labels.text.stroke',
      stylers: [{ color: '#f5f5f5' }],
    },
    {
      featureType: 'poi.park',
      elementType: 'geometry',
      stylers: [{ color: '#c8e6c9' }],
    },
    {
      featureType: 'water',
      elementType: 'geometry',
      stylers: [{ color: '#b3e5fc' }],
    },
  ],

  // High contrast for visual impairment
  highContrast: [
    {
      elementType: 'geometry',
      stylers: [{ color: '#000000' }],
    },
    {
      elementType: 'labels.text.fill',
      stylers: [{ color: '#ffffff' }],
    },
    {
      elementType: 'labels.text.stroke',
      stylers: [{ color: '#000000' }],
    },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{ color: '#ffffff' }],
    },
    {
      featureType: 'poi',
      elementType: 'geometry',
      stylers: [{ color: '#ffff00' }],
    },
  ],

  // Night mode
  night: [
    {
      elementType: 'geometry',
      stylers: [{ color: '#212121' }],
    },
    {
      elementType: 'labels.text.fill',
      stylers: [{ color: '#757575' }],
    },
    {
      elementType: 'labels.text.stroke',
      stylers: [{ color: '#212121' }],
    },
    {
      featureType: 'road',
      elementType: 'geometry',
      stylers: [{ color: '#2c2c2c' }],
    },
  ],
};

// Optimal zoom levels for different contexts
export function getOptimalZoomLevel(context: {
  searchType?: 'walking' | 'driving' | 'transit';
  urgency?: 'low' | 'medium' | 'high';
  radius?: number;
}): number {
  if (context.urgency === 'high') return 16; // Very close zoom for urgent needs
  if (context.searchType === 'walking') return 15;
  if (context.searchType === 'driving') return 12;
  if (context.radius) {
    // Adjust zoom based on radius
    if (context.radius <= 1000) return 15;
    if (context.radius <= 3000) return 14;
    if (context.radius <= 5000) return 13;
    return 12;
  }
  return 14; // Default neighborhood level
}

// Get map style based on user preferences
export function getMapStyle(preferences: {
  anxietyFriendly?: boolean;
  visualAssistance?: boolean;
  darkMode?: boolean;
}): any {
  if (preferences.visualAssistance) {
    return mapStyles.highContrast;
  }
  if (preferences.anxietyFriendly) {
    return mapStyles.anxietyFriendly;
  }
  if (preferences.darkMode) {
    return mapStyles.night;
  }
  return mapStyles.default;
}

// Google Places API types mapping
export const placeTypeMapping: Record<string, string[]> = {
  cafe: ['cafe', 'coffee_shop'],
  restaurant: ['restaurant', 'meal_takeaway', 'meal_delivery'],
  park: ['park', 'campground'],
  library: ['library'],
  community_center: ['community_center'],
  store: ['store', 'shopping_mall', 'supermarket'],
  entertainment: ['movie_theater', 'museum', 'art_gallery'],
  healthcare: ['hospital', 'doctor', 'physiotherapist', 'dentist'],
  worship: ['church', 'mosque', 'synagogue', 'hindu_temple'],
  gym: ['gym', 'spa'],
};

// Feature to accessibility requirement mapping
export const accessibilityFeatureMapping: Record<string, string[]> = {
  wheelchair_accessible: [
    'wheelchair_accessible_entrance',
    'wheelchair_accessible_parking',
    'wheelchair_accessible_restroom',
  ],
  quiet: ['low_noise_level'],
  well_lit: ['good_lighting'],
  gender_neutral_restroom: ['gender_neutral_restroom'],
  sensory_friendly: ['sensory_friendly_environment'],
};

// Distance matrix travel modes
export enum TravelMode {
  WALKING = 'WALKING',
  DRIVING = 'DRIVING',
  TRANSIT = 'TRANSIT',
  BICYCLING = 'BICYCLING',
}

// Default search radius based on travel mode (in meters)
export const defaultSearchRadius: Record<TravelMode, number> = {
  [TravelMode.WALKING]: 2000,
  [TravelMode.DRIVING]: 10000,
  [TravelMode.TRANSIT]: 5000,
  [TravelMode.BICYCLING]: 5000,
};
