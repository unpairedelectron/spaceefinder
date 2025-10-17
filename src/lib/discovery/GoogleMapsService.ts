/**
 * Google Maps Places API Integration Service
 * 
 * Fetches business data from Google Places API with Indian context
 * Supports: Pune & Mumbai focus, local business types, Marathi/Hindi names
 */

import { Client } from '@googlemaps/google-maps-services-js';

// Geographic boundaries for Pune & Mumbai
export const PUNE_BOUNDS = {
  north: 18.6298,
  south: 18.4088,
  east: 73.9870,
  west: 73.7389,
  center: { lat: 18.5204, lng: 73.8567 }
};

export const MUMBAI_BOUNDS = {
  north: 19.2809,
  south: 18.8937,
  east: 72.9780,
  west: 72.7763,
  center: { lat: 19.0760, lng: 72.8777 }
};

// Indian-specific business types
export const INDIAN_BUSINESS_CATEGORIES = [
  'restaurant',
  'cafe',
  'hospital',
  'clinic',
  'pharmacy',
  'park',
  'library',
  'shopping_mall',
  'local_market',
  'temple',
  'mosque',
  'church',
  'gurudwara',
  'train_station',
  'bus_station',
  'metro_station',
  'dhaba',
  'street_food',
  'chaat_stall'
];

export interface GooglePlaceDetails {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  opening_hours?: {
    weekday_text: string[];
    periods: Array<{
      open: { day: number; time: string };
      close?: { day: number; time: string };
    }>;
  };
  price_level?: number;
  rating?: number;
  user_ratings_total?: number;
  types: string[];
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
    time: number;
    language: string;
    profile_photo_url?: string;
  }>;
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  business_status?: string;
  editorial_summary?: {
    language: string;
    overview: string;
  };
}

export class GoogleMapsService {
  private client: Client;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
    this.client = new Client({});
    
    if (!this.apiKey) {
      console.warn('Google Maps API key not configured');
    }
  }

  /**
   * Search for businesses in Pune or Mumbai
   */
  async searchBusinesses(params: {
    query: string;
    location: 'pune' | 'mumbai';
    type?: string;
    radius?: number;
  }): Promise<GooglePlaceDetails[]> {
    const { query, location, type, radius = 5000 } = params;
    const bounds = location === 'pune' ? PUNE_BOUNDS : MUMBAI_BOUNDS;

    try {
      // Use direct HTTP API call instead of client library (more reliable)
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&location=${bounds.center.lat},${bounds.center.lng}&radius=${radius}&key=${this.apiKey}`;
      
      const httpResponse = await fetch(url);
      const data = await httpResponse.json();
      
      if (data.status === 'REQUEST_DENIED' || data.status === 'INVALID_REQUEST') {
        console.error('Google Maps API Error:', data.status, data.error_message);
        throw new Error(`Google Maps API: ${data.error_message || data.status}`);
      }
      
      const response = {
        data: {
          status: data.status,
          results: data.results || []
        }
      };

      if (response.data.status === 'OK') {
        // Fetch detailed information for each place
        const detailedPlaces = await Promise.all(
          response.data.results.slice(0, 20).map((place: any) => 
            this.getPlaceDetails(place.place_id!)
          )
        );

        return detailedPlaces.filter((place): place is GooglePlaceDetails => place !== null);
      }

      return [];
    } catch (error) {
      console.error('Google Maps search error:', error);
      return [];
    }
  }

  /**
   * Get detailed information about a specific place
   */
  async getPlaceDetails(placeId: string): Promise<GooglePlaceDetails | null> {
    try {
      const response = await this.client.placeDetails({
        params: {
          place_id: placeId,
          fields: [
            'place_id',
            'name',
            'formatted_address',
            'geometry',
            'formatted_phone_number',
            'international_phone_number',
            'website',
            'opening_hours',
            'price_level',
            'rating',
            'user_ratings_total',
            'types',
            'reviews',
            'photos',
            'business_status',
            'editorial_summary'
          ],
          language: 'en',
          key: this.apiKey,
        },
      });

      if (response.data.status === 'OK') {
        return response.data.result as GooglePlaceDetails;
      }

      return null;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  }

  /**
   * Get place details with reviews in multiple languages
   */
  async getPlaceDetailsMultiLingual(placeId: string): Promise<{
    english: GooglePlaceDetails | null;
    marathi: GooglePlaceDetails | null;
    hindi: GooglePlaceDetails | null;
  }> {
    const [english, marathi, hindi] = await Promise.all([
      this.getPlaceDetailsInLanguage(placeId, 'en'),
      this.getPlaceDetailsInLanguage(placeId, 'mr'), // Marathi
      this.getPlaceDetailsInLanguage(placeId, 'hi'), // Hindi
    ]);

    return { english, marathi, hindi };
  }

  /**
   * Get place details in a specific language
   */
  private async getPlaceDetailsInLanguage(
    placeId: string,
    language: string
  ): Promise<GooglePlaceDetails | null> {
    try {
      const response = await this.client.placeDetails({
        params: {
          place_id: placeId,
          fields: ['reviews', 'editorial_summary', 'name'],
          language,
          key: this.apiKey,
        },
      });

      if (response.data.status === 'OK') {
        return response.data.result as GooglePlaceDetails;
      }

      return null;
    } catch (error) {
      console.error(`Error fetching place details in ${language}:`, error);
      return null;
    }
  }

  /**
   * Search for nearby businesses with specific accessibility features
   */
  async searchAccessiblePlaces(params: {
    location: { lat: number; lng: number };
    radius?: number;
    type?: string;
  }): Promise<GooglePlaceDetails[]> {
    const { location, radius = 2000, type } = params;

    try {
      const response = await this.client.placesNearby({
        params: {
          location,
          radius,
          type,
          key: this.apiKey,
        },
      });

      if (response.data.status === 'OK') {
        const detailedPlaces = await Promise.all(
          response.data.results.slice(0, 20).map(place => 
            this.getPlaceDetails(place.place_id!)
          )
        );

        return detailedPlaces.filter((place): place is GooglePlaceDetails => place !== null);
      }

      return [];
    } catch (error) {
      console.error('Google Maps nearby search error:', error);
      return [];
    }
  }

  /**
   * Get photo URL from photo reference
   */
  getPhotoUrl(photoReference: string, maxWidth: number = 800): string {
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * Extract Indian-specific business context
   */
  extractIndianContext(place: GooglePlaceDetails): {
    isLocalBusiness: boolean;
    businessType: string;
    localCategory?: string;
    isIndianChain: boolean;
  } {
    const name = place.name.toLowerCase();
    const types = place.types.map(t => t.toLowerCase());

    // Identify Indian business types
    const indianKeywords = ['dhaba', 'chaat', 'vada pav', 'biryani', 'irani', 'udupi', 'south indian'];
    const isLocalBusiness = indianKeywords.some(keyword => name.includes(keyword));

    // Check for Indian chains
    const indianChains = ['haldirams', 'bikanervala', 'saravana bhavan', 'ccd', 'cafe coffee day'];
    const isIndianChain = indianChains.some(chain => name.includes(chain));

    // Determine business type
    let businessType = 'general';
    if (types.includes('restaurant') || types.includes('cafe')) {
      businessType = 'food';
    } else if (types.includes('hospital') || types.includes('clinic')) {
      businessType = 'healthcare';
    } else if (types.includes('park') || types.includes('library')) {
      businessType = 'public_space';
    }

    return {
      isLocalBusiness,
      businessType,
      localCategory: isLocalBusiness ? 'authentic_indian' : undefined,
      isIndianChain,
    };
  }
}

export const googleMapsService = new GoogleMapsService();
