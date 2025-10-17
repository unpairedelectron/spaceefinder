/**
 * Business Discovery Engine
 * 
 * Orchestrates the complete AI-powered business discovery pipeline:
 * 1. Fetch data from Google Maps
 * 2. Enrich with OpenAI analysis
 * 3. Generate comprehensive profiles
 * 4. Manage data quality and verification
 */

import { googleMapsService, type GooglePlaceDetails } from './GoogleMapsService';
import { openAIEnrichmentService, type AIBusinessProfile } from './OpenAIEnrichmentService';

export interface EnrichedBusinessProfile {
  // Google Maps Data
  googleData: GooglePlaceDetails;
  
  // AI-Generated Data
  aiProfile: AIBusinessProfile | null;
  
  // Combined Metadata
  metadata: {
    dataQuality: number; // 0-100
    lastUpdated: Date;
    sources: string[];
    verificationStatus: 'unverified' | 'ai_verified' | 'user_verified' | 'expert_verified';
    confidenceScore: number; // 0-1
  };
  
  // Ready-to-save format
  databaseFormat: {
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
    category: string;
    phone?: string;
    website?: string;
    rating: number;
    totalReviews: number;
    priceLevel?: number;
    features: string[];
    accessibility: Record<string, boolean>;
    safetyScore: number;
    openingHours?: Record<string, string>;
    photos: string[];
  };
}

export class BusinessDiscoveryEngine {
  /**
   * Discover and enrich a single business by place ID
   */
  async discoverBusiness(
    placeId: string,
    location: 'pune' | 'mumbai'
  ): Promise<EnrichedBusinessProfile | null> {
    try {
      // Step 1: Fetch Google Maps data
      console.log(`Fetching Google Maps data for place ${placeId}...`);
      const googleData = await googleMapsService.getPlaceDetails(placeId);
      
      if (!googleData) {
        console.error('Failed to fetch Google Maps data');
        return null;
      }

      // Step 2: Generate AI profile
      console.log('Generating AI-powered analysis...');
      const aiProfile = await openAIEnrichmentService.generateBusinessProfile(
        googleData,
        location
      );

      // Step 3: Calculate data quality
      const dataQuality = this.calculateDataQuality(googleData, aiProfile);

      // Step 4: Build enriched profile
      const enrichedProfile: EnrichedBusinessProfile = {
        googleData,
        aiProfile,
        metadata: {
          dataQuality,
          lastUpdated: new Date(),
          sources: ['google_maps', aiProfile ? 'openai' : null].filter(Boolean) as string[],
          verificationStatus: aiProfile ? 'ai_verified' : 'unverified',
          confidenceScore: aiProfile?.safetyScore.confidence || 0,
        },
        databaseFormat: this.convertToDatabaseFormat(googleData, aiProfile),
      };

      return enrichedProfile;
    } catch (error) {
      console.error('Business discovery error:', error);
      return null;
    }
  }

  /**
   * Discover multiple businesses in a city
   */
  async discoverBusinessesInCity(
    query: string,
    location: 'pune' | 'mumbai',
    limit: number = 20
  ): Promise<EnrichedBusinessProfile[]> {
    try {
      // Search for businesses
      console.log(`Searching for "${query}" in ${location}...`);
      const businesses = await googleMapsService.searchBusinesses({
        query,
        location,
      });

      console.log(`Found ${businesses.length} businesses, enriching ${Math.min(limit, businesses.length)}...`);

      // Enrich businesses (with rate limiting)
      const enriched: EnrichedBusinessProfile[] = [];
      
      for (let i = 0; i < Math.min(limit, businesses.length); i++) {
        const business = businesses[i];
        console.log(`Enriching ${i + 1}/${Math.min(limit, businesses.length)}: ${business.name}`);
        
        const profile = await this.discoverBusiness(business.place_id, location);
        
        if (profile) {
          enriched.push(profile);
        }

        // Rate limiting: wait 1 second between OpenAI calls
        if (i < Math.min(limit, businesses.length) - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      return enriched;
    } catch (error) {
      console.error('Bulk discovery error:', error);
      return [];
    }
  }

  /**
   * Import and enrich a business by name and address
   */
  async importBusinessByNameAddress(
    name: string,
    address: string,
    location: 'pune' | 'mumbai'
  ): Promise<EnrichedBusinessProfile | null> {
    try {
      // Search for the business
      const query = `${name} ${address} ${location}`;
      const businesses = await googleMapsService.searchBusinesses({
        query,
        location,
      });

      if (businesses.length === 0) {
        console.error(`No business found matching: ${query}`);
        return null;
      }

      // Use the first result
      return await this.discoverBusiness(businesses[0].place_id, location);
    } catch (error) {
      console.error('Import business error:', error);
      return null;
    }
  }

  /**
   * Re-analyze existing business with fresh data
   */
  async refreshBusinessData(placeId: string, location: 'pune' | 'mumbai'): Promise<EnrichedBusinessProfile | null> {
    return await this.discoverBusiness(placeId, location);
  }

  /**
   * Calculate overall data quality score (0-100)
   */
  private calculateDataQuality(
    googleData: GooglePlaceDetails,
    aiProfile: AIBusinessProfile | null
  ): number {
    let score = 0;

    // Google Maps data completeness (50 points)
    if (googleData.formatted_address) score += 5;
    if (googleData.formatted_phone_number) score += 5;
    if (googleData.website) score += 5;
    if (googleData.opening_hours) score += 10;
    if (googleData.rating && googleData.rating >= 3) score += 10;
    if (googleData.reviews && googleData.reviews.length >= 5) score += 10;
    if (googleData.photos && googleData.photos.length >= 3) score += 5;

    // AI analysis completeness (50 points)
    if (aiProfile) {
      score += 20; // Basic AI profile exists
      
      if (aiProfile.safetyScore.confidence >= 0.7) score += 15;
      if (aiProfile.features) score += 10;
      if (aiProfile.recommendations && aiProfile.recommendations.length > 0) score += 5;
    }

    return Math.min(100, score);
  }

  /**
   * Convert to database-ready format
   */
  private convertToDatabaseFormat(
    googleData: GooglePlaceDetails,
    aiProfile: AIBusinessProfile | null
  ): EnrichedBusinessProfile['databaseFormat'] {
    // Extract address components
    const addressParts = googleData.formatted_address.split(', ');
    const city = addressParts[addressParts.length - 3] || 'Unknown';
    const state = addressParts[addressParts.length - 2] || 'Maharashtra';

    // Extract features from AI profile
    const features: string[] = [];
    const accessibility: Record<string, boolean> = {};

    if (aiProfile?.features) {
      const { accessibility: acc, inclusivity, safety } = aiProfile.features;

      // Accessibility features (with safety checks)
      if (acc?.wheelchairAccess?.detected) {
        features.push('Wheelchair Accessible');
        accessibility.wheelchairAccess = true;
      }
      if (acc?.ramps?.detected) {
        features.push('Ramps Available');
        accessibility.ramps = true;
      }
      if (acc?.accessibleRestrooms?.detected) {
        features.push('Accessible Restrooms');
        accessibility.accessibleRestrooms = true;
      }
      if (acc?.sensoryFriendly?.detected) {
        features.push('Sensory Friendly');
        accessibility.sensoryFriendly = true;
      }

      // Inclusivity features
      if (inclusivity?.lgbtqFriendly?.detected) {
        features.push('LGBTQ+ Friendly');
      }
      if (inclusivity?.familyFriendly?.detected) {
        features.push('Family Friendly');
      }
    }

    // Get photos URLs
    const photos = googleData.photos
      ? googleData.photos.slice(0, 5).map(p => googleMapsService.getPhotoUrl(p.photo_reference))
      : [];

    return {
      name: googleData.name,
      address: googleData.formatted_address,
      city,
      state,
      country: 'India',
      latitude: googleData.geometry.location.lat,
      longitude: googleData.geometry.location.lng,
      category: googleData.types[0] || 'general',
      phone: googleData.formatted_phone_number,
      website: googleData.website,
      rating: googleData.rating || 0,
      totalReviews: googleData.user_ratings_total || 0,
      priceLevel: googleData.price_level,
      features,
      accessibility,
      safetyScore: aiProfile?.safetyScore.overallScore || 0,
      openingHours: googleData.opening_hours
        ? googleData.opening_hours.weekday_text.reduce((acc, day) => {
            const [dayName, hours] = day.split(': ');
            acc[dayName.toLowerCase()] = hours;
            return acc;
          }, {} as Record<string, string>)
        : undefined,
      photos,
    };
  }

  /**
   * Batch import businesses from a list
   */
  async batchImport(
    businesses: Array<{ name: string; address: string }>,
    location: 'pune' | 'mumbai',
    onProgress?: (current: number, total: number, name: string) => void
  ): Promise<EnrichedBusinessProfile[]> {
    const results: EnrichedBusinessProfile[] = [];

    for (let i = 0; i < businesses.length; i++) {
      const { name, address } = businesses[i];
      
      if (onProgress) {
        onProgress(i + 1, businesses.length, name);
      }

      const profile = await this.importBusinessByNameAddress(name, address, location);
      
      if (profile) {
        results.push(profile);
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    return results;
  }
}

export const businessDiscoveryEngine = new BusinessDiscoveryEngine();
