/**
 * Business Cache Service
 * 
 * Caches Google Maps + OpenAI results in Supabase for faster retrieval
 * - Reduces API calls
 * - Improves search speed (from 30s to <1s)
 * - Stores AI analysis results
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export interface CachedBusiness {
  id: string;
  placeId: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  category?: string;
  phone?: string;
  website?: string;
  rating?: number;
  totalReviews?: number;
  priceLevel?: number;
  safetyScore: number;
  wheelchairAccessible: boolean;
  lgbtqFriendly: boolean;
  sensoryFriendly: boolean;
  quietSpaceAvailable: boolean;
  accessibilityFeatures: string[];
  openNow?: boolean;
  openingHours?: any;
  photos?: string[];
  lastUpdated: Date;
  cacheHits: number;
}

export class BusinessCacheService {
  /**
   * Check if business is cached and fresh (< 7 days old)
   */
  static async getCachedBusiness(placeId: string): Promise<CachedBusiness | null> {
    try {
      const { data, error } = await supabase
        .from('cached_businesses')
        .select('*')
        .eq('place_id', placeId)
        .single();

      if (error || !data) return null;

      // Check if cache is fresh (less than 7 days old)
      const lastUpdated = new Date(data.last_updated);
      const daysSinceUpdate = (Date.now() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysSinceUpdate > 7) {
        return null; // Cache expired
      }

      // Increment cache hit counter
      await supabase
        .from('cached_businesses')
        .update({ cache_hits: data.cache_hits + 1 })
        .eq('place_id', placeId);

      return {
        id: data.id,
        placeId: data.place_id,
        name: data.name,
        address: data.address,
        city: data.city,
        latitude: data.latitude,
        longitude: data.longitude,
        category: data.category,
        phone: data.phone,
        website: data.website,
        rating: data.rating,
        totalReviews: data.total_reviews,
        priceLevel: data.price_level,
        safetyScore: data.safety_score,
        wheelchairAccessible: data.wheelchair_accessible,
        lgbtqFriendly: data.lgbtq_friendly,
        sensoryFriendly: data.sensory_friendly,
        quietSpaceAvailable: data.quiet_space_available,
        accessibilityFeatures: data.accessibility_features || [],
        openNow: data.open_now,
        openingHours: data.opening_hours,
        photos: data.photos || [],
        lastUpdated: new Date(data.last_updated),
        cacheHits: data.cache_hits,
      };
    } catch (error) {
      console.error('Error fetching cached business:', error);
      return null;
    }
  }

  /**
   * Cache a business with AI analysis results
   */
  static async cacheBusiness(business: any): Promise<void> {
    try {
      const { error } = await supabase
        .from('cached_businesses')
        .upsert({
          id: business.placeId,
          place_id: business.placeId,
          name: business.name,
          address: business.address,
          city: business.city || 'mumbai',
          latitude: business.location?.lat || 0,
          longitude: business.location?.lng || 0,
          category: business.category,
          phone: business.phone,
          website: business.website,
          rating: business.rating || 0,
          total_reviews: business.userRatingsTotal || 0,
          price_level: business.priceLevel,
          safety_score: business.safetyScore || 0,
          wheelchair_accessible: business.wheelchairAccessible || false,
          lgbtq_friendly: business.lgbtqFriendly || false,
          sensory_friendly: business.sensoryFriendly || false,
          quiet_space_available: business.quietSpaceAvailable || false,
          accessibility_features: business.accessibilityFeatures || [],
          open_now: business.openNow,
          opening_hours: business.openingHours,
          photos: business.photos || [],
          last_updated: new Date(),
          cache_hits: 0,
        }, {
          onConflict: 'place_id'
        });

      if (error) {
        console.error('Error caching business:', error);
      } else {
        console.log(`✓ Cached: ${business.name}`);
      }
    } catch (error) {
      console.error('Error caching business:', error);
    }
  }

  /**
   * Search cached businesses (fast!)
   */
  static async searchCached(params: {
    city: string;
    query?: string;
    latitude?: number;
    longitude?: number;
    radius?: number;
    minSafetyScore?: number;
    wheelchairAccessible?: boolean;
    lgbtqFriendly?: boolean;
  }): Promise<CachedBusiness[]> {
    try {
      let query = supabase
        .from('cached_businesses')
        .select('*')
        .eq('city', params.city.toLowerCase());

      // Text search
      if (params.query) {
        query = query.textSearch('search_vector', params.query);
      }

      // Safety score filter
      if (params.minSafetyScore) {
        query = query.gte('safety_score', params.minSafetyScore);
      }

      // Accessibility filters
      if (params.wheelchairAccessible) {
        query = query.eq('wheelchair_accessible', true);
      }
      if (params.lgbtqFriendly) {
        query = query.eq('lgbtq_friendly', true);
      }

      // Only return fresh cache (< 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      query = query.gte('last_updated', sevenDaysAgo.toISOString());

      query = query.limit(50);

      const { data, error } = await query;

      if (error) {
        console.error('Cache search error:', error);
        return [];
      }

      return (data || []).map(d => ({
        id: d.id,
        placeId: d.place_id,
        name: d.name,
        address: d.address,
        city: d.city,
        latitude: d.latitude,
        longitude: d.longitude,
        category: d.category,
        phone: d.phone,
        website: d.website,
        rating: d.rating,
        totalReviews: d.total_reviews,
        priceLevel: d.price_level,
        safetyScore: d.safety_score,
        wheelchairAccessible: d.wheelchair_accessible,
        lgbtqFriendly: d.lgbtq_friendly,
        sensoryFriendly: d.sensory_friendly,
        quietSpaceAvailable: d.quiet_space_available,
        accessibilityFeatures: d.accessibility_features || [],
        openNow: d.open_now,
        openingHours: d.opening_hours,
        photos: d.photos || [],
        lastUpdated: new Date(d.last_updated),
        cacheHits: d.cache_hits,
      }));
    } catch (error) {
      console.error('Cache search error:', error);
      return [];
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats() {
    try {
      const { data, error } = await supabase
        .from('cache_statistics')
        .select('*')
        .single();

      if (error) {
        console.error('Cache stats error:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Cache stats error:', error);
      return null;
    }
  }

  /**
   * Clear expired cache (older than 7 days)
   */
  static async clearExpiredCache(): Promise<number> {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      const { data, error } = await supabase
        .from('cached_businesses')
        .delete()
        .lt('last_updated', sevenDaysAgo.toISOString())
        .select('id');

      if (error) {
        console.error('Clear cache error:', error);
        return 0;
      }

      return data?.length || 0;
    } catch (error) {
      console.error('Clear cache error:', error);
      return 0;
    }
  }
}
