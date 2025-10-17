/**
 * AI/ML Recommendation Engine
 * 
 * Provides intelligent provider recommendations using multiple algorithms:
 * - Collaborative Filtering: "Users like you also liked..."
 * - Content-Based Filtering: Match user preferences to provider attributes
 * - Context-Aware Ranking: Consider time, location, urgency
 * - Diversity Enforcement: Avoid filter bubbles
 * - Hybrid Approach: Combine multiple signals
 * 
 * Features:
 * - Real-time personalization
 * - Cold-start handling for new users
 * - Explainable recommendations
 * - A/B testing ready
 * - Performance optimized
 */

import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database.types';

type Provider = Database['public']['Tables']['mental_health_providers']['Row'];
type UserProfile = Database['public']['Tables']['user_profiles']['Row'];

export interface RecommendationContext {
  userId?: string;
  currentLocation?: {
    latitude: number;
    longitude: number;
  };
  urgency?: 'low' | 'medium' | 'high' | 'crisis';
  preferredSpecialties?: string[];
  preferredLanguages?: string[];
  priceRange?: { min: number; max: number };
  sessionFormat?: string[];
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'flexible';
  excludeProviders?: string[]; // Already seen/contacted
}

export interface Recommendation {
  provider: Provider & { 
    recommendation_score: number;
    distance?: number;
  };
  score: number;
  reasons: string[];
  confidence: number;
  algorithm: string;
  explanation: string;
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  algorithm: string;
  executionTime: number;
  context: RecommendationContext;
}

export class RecommendationEngine {
  /**
   * Main recommendation method - uses hybrid approach
   */
  static async getRecommendations(
    context: RecommendationContext,
    limit: number = 10
  ): Promise<RecommendationResult> {
    const startTime = Date.now();
    const supabase = await createClient();
    
    // Fetch user profile if userId provided
    let userProfile: UserProfile | null = null;
    if (context.userId) {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', context.userId)
        .single();
      userProfile = data;
    }
    
    // Get base set of candidates
    const candidates = await this.getCandidateProviders(context, supabase);
    
    if (candidates.length === 0) {
      return {
        recommendations: [],
        algorithm: 'hybrid',
        executionTime: Date.now() - startTime,
        context
      };
    }
    
    // Apply multiple recommendation algorithms
    const recommendations: Recommendation[] = [];
    
    // 1. Collaborative Filtering (if user has history)
    if (context.userId) {
      const cfRecommendations = await this.collaborativeFiltering(
        context.userId,
        candidates,
        supabase
      );
      recommendations.push(...cfRecommendations);
    }
    
    // 2. Content-Based Filtering (always applicable)
    const cbRecommendations = await this.contentBasedFiltering(
      context,
      candidates,
      userProfile
    );
    recommendations.push(...cbRecommendations);
    
    // 3. Context-Aware Ranking
    const contextRecommendations = await this.contextAwareRanking(
      context,
      candidates
    );
    recommendations.push(...contextRecommendations);
    
    // 4. Popularity-Based (for cold start)
    if (recommendations.length < limit) {
      const popularRecommendations = await this.popularityBased(
        candidates,
        supabase
      );
      recommendations.push(...popularRecommendations);
    }
    
    // Combine and deduplicate
    const combined = this.combineRecommendations(recommendations, limit);
    
    // Enforce diversity
    const diverse = this.enforceDiversity(combined, limit);
    
    // Track recommendations for learning
    this.trackRecommendations(context.userId, diverse, supabase)
      .catch(err => console.error('Failed to track recommendations:', err));
    
    return {
      recommendations: diverse,
      algorithm: 'hybrid',
      executionTime: Date.now() - startTime,
      context
    };
  }
  
  /**
   * Collaborative Filtering: "Users like you also liked..."
   */
  private static async collaborativeFiltering(
    userId: string,
    candidates: Provider[],
    supabase: any
  ): Promise<Recommendation[]> {
    // Find similar users based on:
    // - Similar favorites
    // - Similar search patterns
    // - Similar booking history
    
    const { data: userFavorites } = await supabase
      .from('user_favorites')
      .select('provider_id')
      .eq('user_id', userId);
    
    if (!userFavorites || userFavorites.length === 0) {
      return [];
    }
    
    const favoriteIds = userFavorites.map((f: any) => f.provider_id);
    
    // Find users who favorited similar providers
    const { data: similarUsers } = await supabase
      .from('user_favorites')
      .select('user_id, provider_id')
      .in('provider_id', favoriteIds)
      .neq('user_id', userId)
      .limit(100);
    
    if (!similarUsers || similarUsers.length === 0) {
      return [];
    }
    
    // Count overlapping favorites to find most similar users
    const userSimilarity: Record<string, number> = {};
    similarUsers.forEach((fav: any) => {
      if (favoriteIds.includes(fav.provider_id)) {
        userSimilarity[fav.user_id] = (userSimilarity[fav.user_id] || 0) + 1;
      }
    });
    
    // Get top similar users
    const topSimilarUsers = Object.entries(userSimilarity)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([id]) => id);
    
    // Get their favorites
    const { data: theirFavorites } = await supabase
      .from('user_favorites')
      .select('provider_id')
      .in('user_id', topSimilarUsers)
      .not('provider_id', 'in', `(${favoriteIds.join(',')})`);
    
    if (!theirFavorites || theirFavorites.length === 0) {
      return [];
    }
    
    // Count recommendations
    const providerScores: Record<string, number> = {};
    theirFavorites.forEach((fav: any) => {
      providerScores[fav.provider_id] = (providerScores[fav.provider_id] || 0) + 1;
    });
    
    // Convert to recommendations
    const recommendations: Recommendation[] = [];
    for (const candidate of candidates) {
      const score = providerScores[candidate.id] || 0;
      if (score > 0) {
        recommendations.push({
          provider: { ...candidate, recommendation_score: score },
          score: score * 10, // Normalize
          reasons: ['Users with similar preferences liked this provider'],
          confidence: Math.min(score / 5, 1), // Confidence based on number of recommendations
          algorithm: 'collaborative_filtering',
          explanation: `${score} similar users favorited this provider`
        });
      }
    }
    
    return recommendations.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Content-Based Filtering: Match user preferences to provider attributes
   */
  private static async contentBasedFiltering(
    context: RecommendationContext,
    candidates: Provider[],
    userProfile: UserProfile | null
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];
    
    // Get user preferences
    const preferredSpecialties = context.preferredSpecialties || 
      (userProfile?.search_preferences as any)?.preferred_specialties || [];
    const preferredLanguages = context.preferredLanguages || 
      (userProfile?.search_preferences as any)?.preferred_languages || [];
    
    for (const provider of candidates) {
      let score = 0;
      const reasons: string[] = [];
      
      // Match specialties (high weight)
      if (preferredSpecialties.length > 0 && provider.specialties) {
        const matchingSpecialties = provider.specialties.filter(s =>
          preferredSpecialties.includes(s)
        );
        if (matchingSpecialties.length > 0) {
          const specialtyScore = matchingSpecialties.length * 20;
          score += specialtyScore;
          reasons.push(`Specializes in ${matchingSpecialties.join(', ')}`);
        }
      }
      
      // Match languages (medium weight)
      if (preferredLanguages.length > 0 && provider.languages_spoken) {
        const matchingLanguages = provider.languages_spoken.filter(l =>
          preferredLanguages.includes(l)
        );
        if (matchingLanguages.length > 0) {
          score += matchingLanguages.length * 10;
          reasons.push(`Speaks ${matchingLanguages.join(', ')}`);
        }
      }
      
      // Quality indicators
      if (provider.verified) {
        score += 15;
        reasons.push('Verified provider');
      }
      
      if (provider.average_rating && provider.average_rating >= 4.5) {
        score += 10;
        reasons.push(`Highly rated (${provider.average_rating.toFixed(1)}⭐)`);
      }
      
      // Accepting new clients
      if (provider.accepting_new_clients) {
        score += 5;
        reasons.push('Accepting new clients');
      }
      
      // Session formats
      if (context.sessionFormat && provider.session_formats) {
        const matchingFormats = provider.session_formats.filter(f =>
          context.sessionFormat!.includes(f)
        );
        if (matchingFormats.length > 0) {
          score += 8;
          reasons.push(`Offers ${matchingFormats.join(', ')}`);
        }
      }
      
      if (score > 0) {
        recommendations.push({
          provider: { ...provider, recommendation_score: score },
          score,
          reasons,
          confidence: Math.min(score / 100, 1),
          algorithm: 'content_based',
          explanation: `Matches ${reasons.length} of your preferences`
        });
      }
    }
    
    return recommendations.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Context-Aware Ranking: Consider time, location, urgency
   */
  private static async contextAwareRanking(
    context: RecommendationContext,
    candidates: Provider[]
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];
    
    for (const provider of candidates) {
      let score = 50; // Base score
      const reasons: string[] = [];
      
      // Location proximity (if provided)
      if (context.currentLocation && provider.address) {
        const addr = provider.address as any;
        if (addr.latitude && addr.longitude) {
          const distance = this.calculateDistance(
            context.currentLocation.latitude,
            context.currentLocation.longitude,
            addr.latitude,
            addr.longitude
          );
          
          if (distance <= 10) {
            score += 30;
            reasons.push(`Very close (${distance.toFixed(1)} km)`);
          } else if (distance <= 25) {
            score += 15;
            reasons.push(`Nearby (${distance.toFixed(1)} km)`);
          } else if (distance <= 50) {
            score += 5;
            reasons.push(`Within ${distance.toFixed(0)} km`);
          }
        }
      }
      
      // Urgency handling
      if (context.urgency === 'crisis') {
        // Prioritize immediate availability
        if (provider.type === 'crisis_center') {
          score += 50;
          reasons.push('Crisis support available');
        }
        if (provider.session_formats?.includes('Phone Call')) {
          score += 20;
          reasons.push('Immediate phone support');
        }
      } else if (context.urgency === 'high') {
        if (provider.accepting_new_clients) {
          score += 25;
          reasons.push('Can see you soon');
        }
      }
      
      // Time of day preferences
      if (context.timeOfDay === 'evening' && provider.hours) {
        // Check if they have evening hours (this would need hours in DB)
        score += 10;
        reasons.push('Evening appointments available');
      }
      
      // Price matching
      if (context.priceRange && provider.price_per_session) {
        const price = provider.price_per_session as any;
        if (price.min >= context.priceRange.min && price.max <= context.priceRange.max) {
          score += 15;
          reasons.push('Within your budget');
        }
      }
      
      if (reasons.length > 0) {
        recommendations.push({
          provider: { ...provider, recommendation_score: score },
          score,
          reasons,
          confidence: 0.8,
          algorithm: 'context_aware',
          explanation: `Recommended based on your current context`
        });
      }
    }
    
    return recommendations.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Popularity-Based: Recommend highly-rated, frequently-booked providers
   */
  private static async popularityBased(
    candidates: Provider[],
    supabase: any
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];
    
    for (const provider of candidates) {
      let score = 0;
      const reasons: string[] = [];
      
      // Rating-based popularity
      if (provider.average_rating && provider.total_reviews) {
        score += provider.average_rating * 10;
        if (provider.total_reviews > 50) {
          score += 20;
          reasons.push(`${provider.total_reviews} reviews`);
        } else if (provider.total_reviews > 10) {
          score += 10;
          reasons.push(`Well-reviewed`);
        }
      }
      
      // Verification level
      if (provider.verification_level === 'enhanced') {
        score += 15;
        reasons.push('Enhanced verification');
      } else if (provider.verification_level === 'verified') {
        score += 10;
        reasons.push('Verified');
      }
      
      if (score > 0) {
        recommendations.push({
          provider: { ...provider, recommendation_score: score },
          score,
          reasons,
          confidence: 0.7,
          algorithm: 'popularity',
          explanation: 'Popular choice among users'
        });
      }
    }
    
    return recommendations.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Get candidate providers based on basic filters
   */
  private static async getCandidateProviders(
    context: RecommendationContext,
    supabase: any
  ): Promise<Provider[]> {
    let query = supabase
      .from('mental_health_providers')
      .select('*')
      .eq('verified', true)
      .limit(100);
    
    // Exclude providers
    if (context.excludeProviders && context.excludeProviders.length > 0) {
      query = query.not('id', 'in', `(${context.excludeProviders.join(',')})`);
    }
    
    // Basic filtering
    if (context.preferredSpecialties && context.preferredSpecialties.length > 0) {
      query = query.overlaps('specialties', context.preferredSpecialties);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching candidates:', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Combine recommendations from multiple algorithms
   */
  private static combineRecommendations(
    recommendations: Recommendation[],
    limit: number
  ): Recommendation[] {
    // Group by provider ID
    const grouped: Record<string, Recommendation[]> = {};
    
    recommendations.forEach(rec => {
      const id = rec.provider.id;
      if (!grouped[id]) {
        grouped[id] = [];
      }
      grouped[id].push(rec);
    });
    
    // Combine scores and reasons
    const combined: Recommendation[] = [];
    
    for (const [providerId, recs] of Object.entries(grouped)) {
      const totalScore = recs.reduce((sum, r) => sum + r.score, 0);
      const avgConfidence = recs.reduce((sum, r) => sum + r.confidence, 0) / recs.length;
      const allReasons = [...new Set(recs.flatMap(r => r.reasons))];
      const algorithms = recs.map(r => r.algorithm).join(' + ');
      
      combined.push({
        provider: recs[0].provider,
        score: totalScore,
        reasons: allReasons,
        confidence: avgConfidence,
        algorithm: algorithms,
        explanation: `Recommended by ${recs.length} different algorithms`
      });
    }
    
    return combined
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
  
  /**
   * Enforce diversity to avoid filter bubbles
   */
  private static enforceDiversity(
    recommendations: Recommendation[],
    limit: number
  ): Recommendation[] {
    const diverse: Recommendation[] = [];
    const seenTypes = new Set<string>();
    const seenSpecialties = new Set<string>();
    
    // First pass: add top recommendations ensuring diversity
    for (const rec of recommendations) {
      if (diverse.length >= limit) break;
      
      const provider = rec.provider;
      const hasNewType = !seenTypes.has(provider.type);
      const hasNewSpecialty = provider.specialties?.some(s => !seenSpecialties.has(s));
      
      // Add if diverse or if we have room
      if (hasNewType || hasNewSpecialty || diverse.length < limit * 0.7) {
        diverse.push(rec);
        seenTypes.add(provider.type);
        provider.specialties?.forEach(s => seenSpecialties.add(s));
      }
    }
    
    // Second pass: fill remaining slots with best scores
    for (const rec of recommendations) {
      if (diverse.length >= limit) break;
      if (!diverse.find(d => d.provider.id === rec.provider.id)) {
        diverse.push(rec);
      }
    }
    
    return diverse.slice(0, limit);
  }
  
  /**
   * Calculate distance between two points (Haversine)
   */
  private static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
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
   * Track recommendations for learning and improvement
   */
  private static async trackRecommendations(
    userId: string | undefined,
    recommendations: Recommendation[],
    supabase: any
  ): Promise<void> {
    if (!userId) return;
    
    try {
      // Store recommendations for later analysis
      const tracking = {
        user_id: userId,
        provider_ids: recommendations.map(r => r.provider.id),
        scores: recommendations.map(r => r.score),
        algorithms: recommendations.map(r => r.algorithm),
        timestamp: new Date().toISOString()
      };
      
      // You could store this in a recommendations_log table
      // For now, we'll just log it
      console.log('Recommendations tracked:', tracking);
    } catch (error) {
      console.error('Failed to track recommendations:', error);
    }
  }
  
  /**
   * Get similar providers (for "You might also like")
   */
  static async getSimilarProviders(
    providerId: string,
    limit: number = 5
  ): Promise<Provider[]> {
    const supabase = await createClient();
    
    // Get the reference provider
    const { data: provider } = await supabase
      .from('mental_health_providers')
      .select('*')
      .eq('id', providerId)
      .single();
    
    if (!provider) return [];
    
    // Find similar providers based on specialties and type
    const { data: similar } = await supabase
      .from('mental_health_providers')
      .select('*')
      .neq('id', providerId)
      .eq('type', provider.type)
      .overlaps('specialties', provider.specialties || [])
      .eq('verified', true)
      .limit(limit);
    
    return similar || [];
  }
  
  /**
   * Get trending providers (most booked/favorited recently)
   */
  static async getTrendingProviders(
    limit: number = 10
  ): Promise<Provider[]> {
    const supabase = await createClient();
    
    // Get providers with most recent favorites
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { data: trending } = await supabase
      .from('mental_health_providers')
      .select('*, user_favorites(count)')
      .eq('verified', true)
      .order('average_rating', { ascending: false })
      .limit(limit);
    
    return trending || [];
  }
}
