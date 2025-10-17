/**
 * Relevance Scoring Algorithm
 * Weighted scoring: Distance (40%) + Rating (30%) + Feature Match (20%) + Popularity (10%)
 */

import { FilteredSpaceResult, RelevanceScore, SpaceFilters } from '@/types/filters';
import { calculateDistance } from './LocationService';

// ==================== Scoring Weights ====================

const SCORING_WEIGHTS = {
  DISTANCE: 0.4, // 40%
  RATING: 0.3, // 30%
  FEATURE_MATCH: 0.2, // 20%
  POPULARITY: 0.1, // 10%
} as const;

// ==================== Distance Scoring ====================

/**
 * Calculate distance score (0-100)
 * Closer spaces get higher scores
 */
export function calculateDistanceScore(
  userLat?: number,
  userLon?: number,
  spaceLat?: number,
  spaceLon?: number,
  spaceCity?: string,
  userCity?: string
): number {
  // No location available - neutral score
  if (!userLat || !userLon || !spaceLat || !spaceLon) {
    // If same city, give moderate score
    if (spaceCity && userCity && spaceCity === userCity) {
      return 50;
    }
    return 25; // No location data
  }

  const distance = calculateDistance(userLat, userLon, spaceLat, spaceLon);

  // Distance-based scoring
  if (distance <= 1) return 100; // Within 1km
  if (distance <= 2) return 95; // Within 2km
  if (distance <= 5) return 80; // Within 5km
  if (distance <= 10) return 60; // Within 10km
  if (distance <= 25) return 40; // Within 25km
  if (distance <= 50) return 20; // Within 50km
  
  // Same city but far
  if (spaceCity && userCity && spaceCity === userCity) {
    return 15;
  }
  
  return 5; // Different city or very far
}

// ==================== Rating Scoring ====================

/**
 * Calculate rating score (0-100)
 * Based on space rating and review count
 */
export function calculateRatingScore(
  rating: number,
  reviewCount: number
): number {
  // Base score from rating (0-5 stars → 0-100 points)
  let score = (rating / 5) * 100;

  // Confidence adjustment based on review count
  // More reviews = more confidence in rating
  if (reviewCount < 5) {
    score *= 0.7; // 30% penalty for very few reviews
  } else if (reviewCount < 10) {
    score *= 0.85; // 15% penalty for few reviews
  } else if (reviewCount >= 50) {
    score *= 1.05; // 5% bonus for many reviews
  } else if (reviewCount >= 100) {
    score *= 1.1; // 10% bonus for lots of reviews
  }

  // Cap at 100
  return Math.min(100, Math.round(score));
}

// ==================== Feature Matching Scoring ====================

/**
 * Calculate feature match score (0-100)
 * Based on how many required/preferred features the space has
 */
export function calculateFeatureMatchScore(
  space: FilteredSpaceResult,
  filters: SpaceFilters
): { score: number; matchedFeatures: string[] } {
  const matchedFeatures: string[] = [];
  let requiredMatches = 0;
  let requiredCount = 0;
  let optionalMatches = 0;

  // Check accessibility features
  if (filters.accessibility) {
    for (const [key, value] of Object.entries(filters.accessibility)) {
      if (value === true) {
        requiredCount++;
        if (space.features.accessibility[key as keyof typeof space.features.accessibility]) {
          requiredMatches++;
          matchedFeatures.push(key);
        }
      }
    }
  }

  // Check inclusivity features
  if (filters.inclusivity) {
    for (const [key, value] of Object.entries(filters.inclusivity)) {
      if (value === true) {
        requiredCount++;
        if (space.features.inclusivity[key as keyof typeof space.features.inclusivity]) {
          requiredMatches++;
          matchedFeatures.push(key);
        }
      }
    }
  }

  // Check amenities (optional, lower weight)
  if (filters.amenities) {
    for (const [key, value] of Object.entries(filters.amenities)) {
      if (value === true) {
        if (space.features.amenities[key as keyof typeof space.features.amenities]) {
          optionalMatches++;
          matchedFeatures.push(key);
        }
      }
    }
  }

  // Calculate score
  let score = 50; // Base score

  if (requiredCount > 0) {
    // Required features are critical
    const requiredRatio = requiredMatches / requiredCount;
    score = requiredRatio * 100;
  }

  // Add bonus for optional matches (up to 20 points)
  const optionalBonus = Math.min(20, optionalMatches * 5);
  score += optionalBonus;

  // Special feature combinations bonus
  if (matchedFeatures.includes('wheelchairAccessibleEntrance') && 
      matchedFeatures.includes('wheelchairAccessibleRestroom')) {
    score += 10; // Full wheelchair accessibility bonus
  }

  if (matchedFeatures.includes('lgbtqFriendly') && 
      matchedFeatures.includes('genderNeutralRestrooms')) {
    score += 10; // Full LGBTQ+ inclusivity bonus
  }

  if (matchedFeatures.includes('quietEnvironment') && 
      matchedFeatures.includes('goodLighting') &&
      matchedFeatures.includes('wifiAvailable')) {
    score += 10; // Ideal study space bonus
  }

  return {
    score: Math.min(100, Math.round(score)),
    matchedFeatures,
  };
}

// ==================== Popularity Scoring ====================

/**
 * Calculate popularity score (0-100)
 * Based on review count, verified status, and special statuses
 */
export function calculatePopularityScore(
  space: FilteredSpaceResult
): number {
  let score = 0;

  // Review count contribution (0-40 points)
  if (space.reviewCount >= 200) score += 40;
  else if (space.reviewCount >= 100) score += 35;
  else if (space.reviewCount >= 50) score += 30;
  else if (space.reviewCount >= 25) score += 20;
  else if (space.reviewCount >= 10) score += 10;
  else score += 5;

  // Verification (0-20 points)
  if (space.verified.community && space.verified.owner) {
    score += 20; // Both verified
  } else if (space.verified.community || space.verified.owner) {
    score += 10; // One verified
  }

  // Special status (0-40 points)
  if (space.status.featured) score += 15;
  if (space.status.trending) score += 15;
  if (space.status.recentlyUpdated) score += 5;
  if (space.status.newlyAdded) score += 5;

  return Math.min(100, score);
}

// ==================== Combined Relevance Score ====================

/**
 * Calculate overall relevance score for a space
 */
export function calculateRelevanceScore(
  space: FilteredSpaceResult,
  filters: SpaceFilters
): RelevanceScore {
  const userLat = filters.location.userLocation?.latitude;
  const userLon = filters.location.userLocation?.longitude;
  const userCity = filters.location.city;

  // Calculate individual scores
  const distanceScore = calculateDistanceScore(
    userLat,
    userLon,
    space.location.latitude,
    space.location.longitude,
    space.category, // Using category as proxy for city in this example
    userCity
  );

  const ratingScore = calculateRatingScore(space.rating, space.reviewCount);

  const { score: featureMatchScore, matchedFeatures } = calculateFeatureMatchScore(
    space,
    filters
  );

  const popularityScore = calculatePopularityScore(space);

  // Calculate weighted total score
  const totalScore = Math.round(
    distanceScore * SCORING_WEIGHTS.DISTANCE +
    ratingScore * SCORING_WEIGHTS.RATING +
    featureMatchScore * SCORING_WEIGHTS.FEATURE_MATCH +
    popularityScore * SCORING_WEIGHTS.POPULARITY
  );

  // Calculate actual distance if location available
  let distance: number | undefined;
  if (userLat && userLon) {
    distance = calculateDistance(
      userLat,
      userLon,
      space.location.latitude,
      space.location.longitude
    );
  }

  return {
    totalScore,
    distanceScore,
    ratingScore,
    featureMatchScore,
    popularityScore,
    breakdown: {
      distance: distance || 0,
      rating: space.rating,
      matchedFeatures,
      reviewCount: space.reviewCount,
    },
  };
}

// ==================== Batch Scoring ====================

/**
 * Calculate relevance scores for multiple spaces and sort by relevance
 */
export function scoreAndSortSpaces(
  spaces: FilteredSpaceResult[],
  filters: SpaceFilters
): FilteredSpaceResult[] {
  // Calculate relevance for each space
  const spacesWithRelevance = spaces.map((space) => ({
    ...space,
    relevance: calculateRelevanceScore(space, filters),
  }));

  // Sort by total relevance score (highest first)
  return spacesWithRelevance.sort((a, b) => {
    if (!a.relevance || !b.relevance) return 0;
    return b.relevance.totalScore - a.relevance.totalScore;
  });
}

// ==================== Context-Aware Scoring ====================

/**
 * Adjust scores based on time of day and day of week
 */
export function applyContextualBoosts(
  spaces: FilteredSpaceResult[],
  currentTime: Date = new Date()
): FilteredSpaceResult[] {
  const hour = currentTime.getHours();
  const dayOfWeek = currentTime.getDay(); // 0 = Sunday, 6 = Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  return spaces.map((space) => {
    if (!space.relevance) return space;

    let boost = 0;

    // Open now boost
    if (space.openNow) {
      boost += 5;
    }

    // Time-of-day relevance
    if (hour >= 6 && hour < 10) {
      // Morning (6am-10am)
      if (space.category === 'cafe') boost += 3;
      if (space.category === 'gym') boost += 3;
    } else if (hour >= 12 && hour < 14) {
      // Lunch (12pm-2pm)
      if (space.category === 'restaurant') boost += 5;
    } else if (hour >= 17 && hour < 22) {
      // Evening (5pm-10pm)
      if (space.category === 'restaurant') boost += 3;
      if (space.category === 'wellness') boost += 2;
    } else if (hour >= 10 && hour < 17) {
      // Work hours (10am-5pm)
      if (space.category === 'library') boost += 3;
      if (space.category === 'coworking') boost += 3;
    }

    // Weekend boost
    if (isWeekend) {
      if (space.category === 'park') boost += 5;
      if (space.features.inclusivity.familyFriendly) boost += 3;
    }

    // Apply boost
    return {
      ...space,
      relevance: {
        ...space.relevance,
        totalScore: Math.min(100, space.relevance.totalScore + boost),
      },
    };
  });
}

// ==================== Filter-Specific Scoring ====================

/**
 * Apply category-specific scoring adjustments
 */
export function applyCategoryScoring(
  spaces: FilteredSpaceResult[],
  category?: string
): FilteredSpaceResult[] {
  if (!category || category === 'all') return spaces;

  return spaces.map((space) => {
    if (!space.relevance) return space;

    // Exact category match gets bonus
    if (space.category === category) {
      return {
        ...space,
        relevance: {
          ...space.relevance,
          featureMatchScore: Math.min(100, space.relevance.featureMatchScore + 15),
          totalScore: Math.min(100, space.relevance.totalScore + 5),
        },
      };
    }

    return space;
  });
}

// ==================== Price-Based Scoring ====================

/**
 * Adjust scores based on price preferences
 */
export function applyPriceScoring(
  spaces: FilteredSpaceResult[],
  preferredPriceRanges?: ('₹' | '₹₹' | '₹₹₹' | '₹₹₹₹')[]
): FilteredSpaceResult[] {
  if (!preferredPriceRanges || preferredPriceRanges.length === 0) {
    return spaces;
  }

  return spaces.map((space) => {
    if (!space.relevance) return space;

    // Exact price match gets bonus
    if (preferredPriceRanges.includes(space.priceRange)) {
      return {
        ...space,
        relevance: {
          ...space.relevance,
          totalScore: Math.min(100, space.relevance.totalScore + 5),
        },
      };
    }

    return space;
  });
}

// ==================== Export ====================

export const RelevanceScoring = {
  calculateRelevanceScore,
  scoreAndSortSpaces,
  applyContextualBoosts,
  applyCategoryScoring,
  applyPriceScoring,
  calculateDistanceScore,
  calculateRatingScore,
  calculateFeatureMatchScore,
  calculatePopularityScore,
};
