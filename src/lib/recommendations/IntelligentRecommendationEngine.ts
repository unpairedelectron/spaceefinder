/**
 * Intelligent Recommendation Engine
 * 
 * Context-aware recommendations based on:
 * - User needs & accessibility requirements
 * - Current location & time
 * - Indian cultural context & appropriateness
 * - Past behavior & preferences
 */

import type { EnrichedBusinessProfile } from '../discovery/BusinessDiscoveryEngine';

export interface UserContext {
  // Location & Time
  currentLocation: {
    latitude: number;
    longitude: number;
    city: 'pune' | 'mumbai';
  };
  currentTime: Date;
  
  // User Preferences
  accessibilityNeeds?: {
    wheelchairAccess?: boolean;
    sensoryFriendly?: boolean;
    hearingImpaired?: boolean;
    visuallyImpaired?: boolean;
    cognitiveSupport?: boolean;
  };
  
  inclusionPreferences?: {
    lgbtqFriendly?: boolean;
    familyFriendly?: boolean;
    petFriendly?: boolean;
    singleFriendly?: boolean;
  };
  
  // Cultural & Religious
  culturalPreferences?: {
    vegetarianOnly?: boolean;
    veganOnly?: boolean;
    halalRequired?: boolean;
    jainFood?: boolean;
    religiousSensitivity?: boolean;
  };
  
  // Budget & Preferences
  priceRange?: 'budget' | 'moderate' | 'upscale' | 'luxury';
  language?: 'en' | 'mr' | 'hi';
  travelMode?: 'walking' | 'transit' | 'driving';
  
  // Past Behavior
  previousVisits?: string[]; // Business IDs
  favorites?: string[];
  ratings?: Record<string, number>;
}

export interface RecommendationScore {
  businessId: string;
  businessName: string;
  overallScore: number; // 0-100
  breakdown: {
    relevance: number; // How well it matches needs (0-30)
    accessibility: number; // Accessibility match (0-25)
    proximity: number; // Distance factor (0-20)
    timing: number; // Time appropriateness (0-10)
    cultural: number; // Cultural fit (0-10)
    popularity: number; // Rating & reviews (0-5)
  };
  reasons: string[]; // Why recommended
  warnings?: string[]; // Potential concerns
  culturalNotes?: string[]; // Indian context notes
}

export interface RecommendationResult {
  recommendations: RecommendationScore[];
  totalAnalyzed: number;
  contextSummary: string;
  timestamp: Date;
}

export class IntelligentRecommendationEngine {
  /**
   * Generate personalized recommendations
   */
  async recommend(
    businesses: EnrichedBusinessProfile[],
    userContext: UserContext,
    limit: number = 10
  ): Promise<RecommendationResult> {
    console.log(`Analyzing ${businesses.length} businesses for recommendations...`);

    // Score each business
    const scores: RecommendationScore[] = businesses.map(business =>
      this.scoreBusinessForUser(business, userContext)
    );

    // Sort by overall score (descending)
    scores.sort((a, b) => b.overallScore - a.overallScore);

    // Take top N
    const topRecommendations = scores.slice(0, limit);

    const contextSummary = this.generateContextSummary(userContext);

    return {
      recommendations: topRecommendations,
      totalAnalyzed: businesses.length,
      contextSummary,
      timestamp: new Date(),
    };
  }

  /**
   * Score a business for a specific user context
   */
  private scoreBusinessForUser(
    business: EnrichedBusinessProfile,
    context: UserContext
  ): RecommendationScore {
    const breakdown = {
      relevance: this.scoreRelevance(business, context),
      accessibility: this.scoreAccessibility(business, context),
      proximity: this.scoreProximity(business, context),
      timing: this.scoreTiming(business, context),
      cultural: this.scoreCultural(business, context),
      popularity: this.scorePopularity(business),
    };

    const overallScore = Object.values(breakdown).reduce((sum, score) => sum + score, 0);

    const reasons = this.generateReasons(business, context, breakdown);
    const warnings = this.generateWarnings(business, context);
    const culturalNotes = this.generateCulturalNotes(business, context);

    return {
      businessId: business.googleData.place_id,
      businessName: business.databaseFormat.name,
      overallScore,
      breakdown,
      reasons,
      warnings: warnings.length > 0 ? warnings : undefined,
      culturalNotes: culturalNotes.length > 0 ? culturalNotes : undefined,
    };
  }

  /**
   * Score relevance to user needs (0-30)
   */
  private scoreRelevance(business: EnrichedBusinessProfile, context: UserContext): number {
    let score = 15; // Base score

    const features = business.aiProfile?.features;
    if (!features) return score;

    // Boost for matching accessibility needs
    if (context.accessibilityNeeds?.wheelchairAccess && features.accessibility.wheelchairAccess.detected) {
      score += 5;
    }
    if (context.accessibilityNeeds?.sensoryFriendly && features.accessibility.sensoryFriendly.detected) {
      score += 5;
    }

    // Boost for matching inclusion preferences
    if (context.inclusionPreferences?.lgbtqFriendly && features.inclusivity.lgbtqFriendly.detected) {
      score += 5;
    }
    if (context.inclusionPreferences?.familyFriendly && features.inclusivity.familyFriendly.detected) {
      score += 3;
    }

    return Math.min(30, score);
  }

  /**
   * Score accessibility match (0-25)
   */
  private scoreAccessibility(business: EnrichedBusinessProfile, context: UserContext): number {
    if (!context.accessibilityNeeds) return 15; // No specific needs, give average score

    const features = business.aiProfile?.features?.accessibility;
    if (!features) return 5;

    let score = 0;
    let needsCount = 0;
    let matchesCount = 0;

    // Check each accessibility need
    if (context.accessibilityNeeds.wheelchairAccess) {
      needsCount++;
      if (features.wheelchairAccess.detected && features.wheelchairAccess.confidence >= 0.7) {
        matchesCount++;
      }
    }

    if (context.accessibilityNeeds.sensoryFriendly) {
      needsCount++;
      if (features.sensoryFriendly.detected && features.sensoryFriendly.confidence >= 0.7) {
        matchesCount++;
      }
    }

    // Calculate match percentage
    if (needsCount > 0) {
      score = (matchesCount / needsCount) * 25;
    } else {
      score = 15; // No specific needs
    }

    return Math.round(score);
  }

  /**
   * Score proximity to user location (0-20)
   */
  private scoreProximity(business: EnrichedBusinessProfile, context: UserContext): number {
    const businessLat = business.databaseFormat.latitude;
    const businessLng = business.databaseFormat.longitude;
    const userLat = context.currentLocation.latitude;
    const userLng = context.currentLocation.longitude;

    // Calculate distance in kilometers using Haversine formula
    const distance = this.calculateDistance(userLat, userLng, businessLat, businessLng);

    // Score based on distance and travel mode
    let maxDistance: number;
    switch (context.travelMode) {
      case 'walking':
        maxDistance = 2; // 2 km
        break;
      case 'transit':
        maxDistance = 10; // 10 km
        break;
      case 'driving':
        maxDistance = 20; // 20 km
        break;
      default:
        maxDistance = 10;
    }

    // Linear scoring: closer = better
    const score = Math.max(0, 20 * (1 - distance / maxDistance));
    return Math.round(score);
  }

  /**
   * Score timing appropriateness (0-10)
   */
  private scoreTiming(business: EnrichedBusinessProfile, context: UserContext): number {
    const now = context.currentTime;
    const hour = now.getHours();

    // Check if open now (if we have hours)
    const isOpen = this.isBusinessOpen(business, now);
    if (!isOpen) return 2; // Low score if closed

    let score = 5; // Base score for being open

    // Time-of-day appropriateness
    const category = business.databaseFormat.category;

    if (hour >= 6 && hour < 11) {
      // Morning (6 AM - 11 AM)
      if (category.includes('cafe') || category.includes('restaurant')) score += 3;
    } else if (hour >= 11 && hour < 14) {
      // Lunch (11 AM - 2 PM)
      if (category.includes('restaurant')) score += 5;
    } else if (hour >= 17 && hour < 22) {
      // Evening (5 PM - 10 PM)
      if (category.includes('restaurant') || category.includes('bar')) score += 4;
    } else if (hour >= 22 || hour < 6) {
      // Late night / Early morning
      if (category.includes('24_hour')) score += 3;
      else score = 2; // Most places would be closed
    }

    return Math.min(10, score);
  }

  /**
   * Score cultural fit (0-10)
   */
  private scoreCultural(business: EnrichedBusinessProfile, context: UserContext): number {
    let score = 5; // Base score

    const indianContext = business.aiProfile?.features?.indianContext;
    if (!indianContext) return score;

    // Cultural appropriateness rating
    if (indianContext.localCulturalAppropriateness.rating >= 4) {
      score += 3;
    } else if (indianContext.localCulturalAppropriateness.rating >= 3) {
      score += 2;
    }

    // Language support
    if (context.language === 'mr' && indianContext.languageSupport.includes('Marathi')) {
      score += 2;
    } else if (context.language === 'hi' && indianContext.languageSupport.includes('Hindi')) {
      score += 2;
    }

    // Regional accessibility
    if (indianContext.regionalAccessibility.rating >= 4) {
      score += 1;
    }

    return Math.min(10, score);
  }

  /**
   * Score popularity (0-5)
   */
  private scorePopularity(business: EnrichedBusinessProfile): number {
    const rating = business.databaseFormat.rating;
    const reviewCount = business.databaseFormat.totalReviews;

    let score = 0;

    // Rating component (0-3)
    if (rating >= 4.5) score += 3;
    else if (rating >= 4.0) score += 2;
    else if (rating >= 3.5) score += 1;

    // Review count component (0-2)
    if (reviewCount >= 100) score += 2;
    else if (reviewCount >= 50) score += 1;

    return score;
  }

  /**
   * Generate reasons for recommendation
   */
  private generateReasons(
    business: EnrichedBusinessProfile,
    context: UserContext,
    breakdown: RecommendationScore['breakdown']
  ): string[] {
    const reasons: string[] = [];

    // Accessibility reasons
    if (breakdown.accessibility >= 20) {
      reasons.push('Excellent accessibility features match your needs');
    } else if (breakdown.accessibility >= 15) {
      reasons.push('Good accessibility options available');
    }

    // Proximity reasons
    if (breakdown.proximity >= 15) {
      reasons.push('Very close to your current location');
    } else if (breakdown.proximity >= 10) {
      reasons.push('Within convenient distance');
    }

    // Cultural fit
    if (breakdown.cultural >= 8) {
      reasons.push('Matches your cultural and dietary preferences');
    }

    // High rating
    if (breakdown.popularity >= 4) {
      reasons.push(`Highly rated (${business.databaseFormat.rating}★)`);
    }

    // Safety score
    if (business.databaseFormat.safetyScore >= 80) {
      reasons.push('High safety and inclusivity score');
    }

    // Timing
    if (breakdown.timing >= 8) {
      reasons.push('Perfect timing for this type of venue');
    }

    return reasons;
  }

  /**
   * Generate warnings if any
   */
  private generateWarnings(
    business: EnrichedBusinessProfile,
    context: UserContext
  ): string[] {
    const warnings: string[] = [];

    // Accessibility warnings
    if (context.accessibilityNeeds?.wheelchairAccess) {
      const hasAccess = business.aiProfile?.features?.accessibility.wheelchairAccess.detected;
      if (!hasAccess) {
        warnings.push('Wheelchair accessibility not confirmed');
      }
    }

    // Cultural warnings - check cultural appropriateness rating
    if (context.culturalPreferences) {
      const indianContext = business.aiProfile?.features?.indianContext;
      if (indianContext && indianContext.localCulturalAppropriateness.rating < 3) {
        warnings.push('May not fully match cultural preferences');
      }
    }

    // Distance warning
    const distance = this.calculateDistance(
      context.currentLocation.latitude,
      context.currentLocation.longitude,
      business.databaseFormat.latitude,
      business.databaseFormat.longitude
    );
    if (distance > 10 && context.travelMode === 'walking') {
      warnings.push(`${distance.toFixed(1)} km away - consider alternate transport`);
    }

    // Timing warning
    const isOpen = this.isBusinessOpen(business, context.currentTime);
    if (!isOpen) {
      warnings.push('Currently closed - check opening hours');
    }

    return warnings;
  }

  /**
   * Generate cultural notes
   */
  private generateCulturalNotes(
    business: EnrichedBusinessProfile,
    context: UserContext
  ): string[] {
    const notes: string[] = [];
    const indianContext = business.aiProfile?.features?.indianContext;

    if (!indianContext) return notes;

    // Language support
    if (indianContext.languageSupport.length > 1) {
      notes.push(`Languages: ${indianContext.languageSupport.join(', ')}`);
    }

    // Cultural appropriateness
    if (indianContext.localCulturalAppropriateness.rating >= 4) {
      notes.push('Highly culturally appropriate for local context');
    }

    // Festival awareness
    if (indianContext.festivalAwareness.detected && indianContext.festivalAwareness.confidence >= 0.7) {
      notes.push('Recognizes and celebrates local festivals');
    }

    // Regional accessibility
    if (indianContext.regionalAccessibility.rating >= 4) {
      notes.push('Well-adapted to regional needs and preferences');
    }

    // City-specific notes
    if (context.language === 'mr' && context.currentLocation.city === 'pune') {
      if (indianContext.languageSupport.includes('Marathi')) {
        notes.push('Marathi-speaking staff available');
      }
    }

    return notes;
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Check if business is open at given time
   */
  private isBusinessOpen(business: EnrichedBusinessProfile, time: Date): boolean {
    const hours = business.databaseFormat.openingHours;
    if (!hours) return true; // Assume open if no hours data

    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = days[time.getDay()];
    const dayHours = hours[dayName];

    if (!dayHours) return true;
    if (dayHours.toLowerCase().includes('closed')) return false;

    // Simple check (would need more robust parsing in production)
    return true;
  }

  /**
   * Generate context summary
   */
  private generateContextSummary(context: UserContext): string {
    const parts: string[] = [];

    if (context.accessibilityNeeds) {
      const needs = Object.keys(context.accessibilityNeeds).filter(
        k => context.accessibilityNeeds![k as keyof typeof context.accessibilityNeeds]
      );
      if (needs.length > 0) {
        parts.push(`Accessibility: ${needs.join(', ')}`);
      }
    }

    if (context.culturalPreferences) {
      const prefs = Object.keys(context.culturalPreferences).filter(
        k => context.culturalPreferences![k as keyof typeof context.culturalPreferences]
      );
      if (prefs.length > 0) {
        parts.push(`Cultural: ${prefs.join(', ')}`);
      }
    }

    if (context.travelMode) {
      parts.push(`Travel: ${context.travelMode}`);
    }

    if (context.priceRange) {
      parts.push(`Budget: ${context.priceRange}`);
    }

    return parts.join(' | ') || 'General recommendations';
  }
}

export const recommendationEngine = new IntelligentRecommendationEngine();
