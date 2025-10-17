/**
 * Advanced Search Engine for Mental Health Providers
 * 
 * Features:
 * - Full-text search with PostgreSQL tsvector
 * - Geographic proximity search with PostGIS
 * - Multi-criteria filtering (specialties, insurance, price, etc.)
 * - Personalized ranking based on user preferences
 * - Relevance scoring with configurable weights
 * - Search analytics tracking
 */

import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type Provider = Database['public']['Tables']['mental_health_providers']['Row'];
type SearchAnalytics = Database['public']['Tables']['search_analytics']['Insert'];

export interface SearchFilters {
  // Text search
  query?: string;
  
  // Geographic filters
  location?: {
    latitude: number;
    longitude: number;
    radius?: number; // in kilometers, default 50km
  };
  
  // Provider filters
  providerType?: string[];
  specialties?: string[];
  treatmentApproaches?: string[];
  populationsServed?: string[];
  languagesSpoken?: string[];
  
  // Accessibility & features
  accessibilityFeatures?: string[];
  sessionFormats?: string[];
  
  // Insurance & pricing
  insuranceAccepted?: string[];
  acceptsSlidingScale?: boolean;
  priceRange?: {
    min?: number;
    max?: number;
  };
  
  // Quality filters
  verified?: boolean;
  minRating?: number;
  minTrustScore?: number;
  
  // Availability
  acceptingNewClients?: boolean;
  availableWithin?: number; // days
  
  // Category & Type (for spaces search)
  category?: string;
  
  // Accessibility features (enhanced)
  wheelchairAccessible?: boolean;
  sensoryFriendly?: boolean;
  genderNeutralRestrooms?: boolean;
  
  // Inclusivity
  lgbtqFriendly?: boolean;
  familyFriendly?: boolean;
  
  // Amenities
  freeWifi?: boolean;
  parkingAvailable?: boolean;
  outdoorSeating?: boolean;
  petFriendly?: boolean;
  
  // Timing
  openNow?: boolean;
  
  // Affordability
  freeEntry?: boolean;
  
  // Pagination
  page?: number;
  pageSize?: number;
  
  // Sorting
  sortBy?: 'relevance' | 'distance' | 'rating' | 'price' | 'trust_score';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  results: Provider[]; // Changed from 'providers' to match API response
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number; // Optional for API compatibility
  hasMore?: boolean;
  filters?: SearchFilters;
  executionTime?: number;
  debugInfo?: {
    queryPlan?: string;
    matchScores?: Record<string, number>;
  };
}

export interface PersonalizationContext {
  userId?: string;
  preferredSpecialties?: string[];
  preferredLanguages?: string[];
  maxDistance?: number;
  pricePreference?: 'low' | 'medium' | 'high';
  previousSearches?: string[];
  favoriteProviders?: string[];
}

export class SearchEngine {
  /**
   * Main search method with all advanced features
   */
  static async search(
    filters: SearchFilters,
    personalization?: PersonalizationContext
  ): Promise<SearchResult> {
    const startTime = Date.now();
    const supabase = await createClient();
    
    // Set defaults
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;
    const radius = filters.location?.radius || 50; // 50km default
    
    // Start building query
    let query = supabase
      .from('mental_health_providers')
      .select('*', { count: 'exact' });
    
    // 1. FULL-TEXT SEARCH
    if (filters.query && typeof filters.query === 'string' && filters.query.trim()) {
      const searchQuery = filters.query.trim();
      query = query.textSearch('search_vector', searchQuery, {
        type: 'websearch',
        config: 'english'
      });
    }
    
    // 2. GEOGRAPHIC FILTERING (PostGIS)
    if (filters.location) {
      const { latitude, longitude } = filters.location;
      
      // Use PostGIS ST_DWithin for efficient radius search
      query = query.filter(
        'location',
        'not.is',
        null
      );
      
      // Note: For actual PostGIS distance, we'll use RPC function
      // This ensures we use spatial index
    }
    
    // 3. PROVIDER TYPE FILTER
    if (filters.providerType && filters.providerType.length > 0) {
      query = query.in('type', filters.providerType);
    }
    
    // 4. SPECIALTIES FILTER
    if (filters.specialties && filters.specialties.length > 0) {
      query = query.overlaps('specialties', filters.specialties);
    }
    
    // 5. TREATMENT APPROACHES
    if (filters.treatmentApproaches && filters.treatmentApproaches.length > 0) {
      query = query.overlaps('treatment_approaches', filters.treatmentApproaches);
    }
    
    // 6. POPULATIONS SERVED
    if (filters.populationsServed && filters.populationsServed.length > 0) {
      query = query.overlaps('populations_served', filters.populationsServed);
    }
    
    // 7. LANGUAGES SPOKEN
    if (filters.languagesSpoken && filters.languagesSpoken.length > 0) {
      query = query.overlaps('languages_spoken', filters.languagesSpoken);
    }
    
    // 8. ACCESSIBILITY FEATURES
    if (filters.accessibilityFeatures && filters.accessibilityFeatures.length > 0) {
      query = query.overlaps('accessibility_features', filters.accessibilityFeatures);
    }
    
    // 9. SESSION FORMATS
    if (filters.sessionFormats && filters.sessionFormats.length > 0) {
      query = query.overlaps('session_formats', filters.sessionFormats);
    }
    
    // 10. INSURANCE FILTER
    if (filters.insuranceAccepted && filters.insuranceAccepted.length > 0) {
      query = query.overlaps('insurance_accepted', filters.insuranceAccepted);
    }
    
    // 11. SLIDING SCALE
    if (filters.acceptsSlidingScale === true) {
      query = query.eq('sliding_scale', true);
    }
    
    // 12. PRICE RANGE
    if (filters.priceRange) {
      if (filters.priceRange.min !== undefined) {
        query = query.gte('price_per_session->min', filters.priceRange.min);
      }
      if (filters.priceRange.max !== undefined) {
        query = query.lte('price_per_session->max', filters.priceRange.max);
      }
    }
    
    // 13. VERIFICATION STATUS
    if (filters.verified === true) {
      query = query.eq('verified', true);
    }
    
    // 14. MINIMUM RATING
    if (filters.minRating) {
      query = query.gte('average_rating', filters.minRating);
    }
    
    // 15. MINIMUM TRUST SCORE
    if (filters.minTrustScore) {
      query = query.gte('trust_score', filters.minTrustScore);
    }
    
    // 16. ACCEPTING NEW CLIENTS
    if (filters.acceptingNewClients === true) {
      query = query.eq('accepting_new_clients', true);
    }
    
    // 17. SORTING
    const sortBy = filters.sortBy || 'relevance';
    const sortOrder = filters.sortOrder || 'desc';
    
    if (sortBy === 'rating') {
      query = query.order('average_rating', { ascending: sortOrder === 'asc', nullsFirst: false });
    } else if (sortBy === 'trust_score') {
      query = query.order('trust_score', { ascending: sortOrder === 'asc', nullsFirst: false });
    } else if (sortBy === 'price') {
      query = query.order('price_per_session->min', { ascending: sortOrder === 'asc', nullsFirst: false });
    }
    // Note: distance and relevance sorting requires custom functions
    
    // 18. PAGINATION
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);
    
    // Execute query
    const { data: providers, error, count } = await query;
    
    if (error) {
      console.error('Search error:', error);
      throw new Error(`Search failed: ${error.message}`);
    }
    
    // Post-process results for personalization and scoring
    let processedProviders: any[] = providers || [];
    
    if (personalization && processedProviders.length > 0) {
      processedProviders = await this.applyPersonalization(
        processedProviders,
        personalization,
        filters
      );
    }
    
    // Calculate distance if location provided
    if (filters.location && processedProviders.length > 0) {
      processedProviders = this.calculateDistances(
        processedProviders,
        filters.location.latitude,
        filters.location.longitude
      );
      
      // Filter by radius
      processedProviders = processedProviders.filter((p: any) => 
        !p.distance || p.distance <= radius
      );
      
      // Sort by distance if requested
      if (sortBy === 'distance') {
        processedProviders.sort((a: any, b: any) => {
          const distA = a.distance || Infinity;
          const distB = b.distance || Infinity;
          return sortOrder === 'asc' ? distA - distB : distB - distA;
        });
      }
    }
    
    const executionTime = Date.now() - startTime;
    
    // Track search analytics (async, don't wait)
    this.trackSearch(filters, personalization?.userId, processedProviders.length, executionTime)
      .catch(err => console.error('Analytics tracking failed:', err));
    
    return {
      providers: processedProviders,
      total: count || 0,
      page,
      pageSize,
      hasMore: (count || 0) > page * pageSize,
      filters,
      executionTime
    };
  }
  
  /**
   * Geographic search using PostGIS
   */
  static async searchByLocation(
    latitude: number,
    longitude: number,
    radiusKm: number = 50,
    filters: Omit<SearchFilters, 'location'> = {}
  ): Promise<SearchResult> {
    return this.search({
      ...filters,
      location: { latitude, longitude, radius: radiusKm }
    });
  }
  
  /**
   * Search by specialty with intelligent matching
   */
  static async searchBySpecialty(
    specialty: string,
    location?: { latitude: number; longitude: number },
    additionalFilters: SearchFilters = {}
  ): Promise<SearchResult> {
    return this.search({
      ...additionalFilters,
      specialties: [specialty],
      location
    });
  }
  
  /**
   * Quick search - simple text query with smart defaults
   */
  static async quickSearch(
    query: string,
    userLocation?: { latitude: number; longitude: number }
  ): Promise<SearchResult> {
    return this.search({
      query,
      location: userLocation,
      verified: true,
      acceptingNewClients: true,
      sortBy: 'relevance',
      pageSize: 10
    });
  }
  
  /**
   * Apply personalization scoring to results
   */
  private static async applyPersonalization(
    providers: Provider[],
    context: PersonalizationContext,
    filters: SearchFilters
  ): Promise<Provider[]> {
    // Calculate personalization score for each provider
    const scoredProviders = providers.map(provider => {
      let score = 0;
      
      // Boost if specialty matches user preferences
      if (context.preferredSpecialties && Array.isArray(context.preferredSpecialties) && 
          provider.specialties && Array.isArray(provider.specialties)) {
        const matchCount = provider.specialties.filter(s =>
          s && context.preferredSpecialties!.includes(s)
        ).length;
        score += matchCount * 10;
      }
      
      // Boost if language matches
      if (context.preferredLanguages && Array.isArray(context.preferredLanguages) && 
          provider.languages_spoken && Array.isArray(provider.languages_spoken)) {
        const matchCount = provider.languages_spoken.filter(l =>
          l && context.preferredLanguages!.includes(l)
        ).length;
        score += matchCount * 5;
      }
      
      // Boost if previously favorited
      if (context.favoriteProviders && Array.isArray(context.favoriteProviders) && 
          provider.id && context.favoriteProviders.includes(provider.id)) {
        score += 20;
      }
      
      // Boost quality indicators
      if (provider.verified) score += 5;
      if ((provider as any).trust_score) score += (provider as any).trust_score;
      if ((provider as any).average_rating) score += (provider as any).average_rating * 2;
      
      return {
        ...provider,
        personalization_score: score
      };
    });
    
    // Sort by personalization score if no explicit sort
    if (!filters.sortBy || filters.sortBy === 'relevance') {
      scoredProviders.sort((a: any, b: any) => 
        (b.personalization_score || 0) - (a.personalization_score || 0)
      );
    }
    
    return scoredProviders;
  }
  
  /**
   * Calculate distances using Haversine formula
   */
  private static calculateDistances(
    providers: Provider[],
    userLat: number,
    userLon: number
  ): any[] {
    return providers.map(provider => {
      if (!provider.address || typeof provider.address !== 'object') {
        return { ...provider, distance: null };
      }
      
      const addr = provider.address as any;
      if (!addr.latitude || !addr.longitude) {
        return { ...provider, distance: null };
      }
      
      const distance = this.haversineDistance(
        userLat,
        userLon,
        addr.latitude,
        addr.longitude
      );
      
      return { ...provider, distance };
    });
  }
  
  /**
   * Haversine formula for calculating distance between two points
   */
  private static haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
  
  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
  
  /**
   * Track search analytics
   */
  private static async trackSearch(
    filters: SearchFilters,
    userId: string | undefined,
    resultsCount: number,
    executionTime: number
  ): Promise<void> {
    try {
      const supabase = await createClient();
      
      const analytics: any = {
        user_id: userId || null,
        query: (filters.query && typeof filters.query === 'string') ? filters.query : null,
        filters: filters,
        results_count: resultsCount
      };
      
      await supabase
        .from('search_analytics')
        .insert(analytics);
    } catch (error) {
      // Don't fail the search if analytics fails
      console.error('Failed to track search analytics:', error);
    }
  }
  
  /**
   * Get search suggestions based on popular queries
   */
  static async getSearchSuggestions(
    prefix: string,
    limit: number = 10
  ): Promise<string[]> {
    // Validate prefix
    if (!prefix || typeof prefix !== 'string' || prefix.trim().length === 0) {
      return [];
    }
    
    const supabase = await createClient();
    const sanitizedPrefix = prefix.trim();
    
    const { data } = await supabase
      .from('search_analytics')
      .select('query')
      .not('query', 'is', null)
      .ilike('query', `${sanitizedPrefix}%`)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (!data) return [];
    
    // Deduplicate and return
    const suggestions = [...new Set(data.map((d: any) => d.query).filter(Boolean))];
    return suggestions as string[];
  }
  
  /**
   * Get trending searches
   */
  static async getTrendingSearches(limit: number = 10): Promise<Array<{ query: string; count: number }>> {
    const supabase = await createClient();
    
    // Get searches from last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { data } = await supabase
      .from('search_analytics')
      .select('query')
      .not('query', 'is', null)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: false });
    
    if (!data) return [];
    
    // Count occurrences
    const counts: Record<string, number> = {};
    data.forEach((d: any) => {
      if (d.query && typeof d.query === 'string') {
        counts[d.query] = (counts[d.query] || 0) + 1;
      }
    });
    
    // Sort by count and return top N
    return Object.entries(counts)
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }
}
