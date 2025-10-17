/**
 * Recommendation API - Get Personalized Recommendations
 * 
 * POST /api/recommendations/personalized
 * Get context-aware business recommendations
 */

import { NextRequest, NextResponse } from 'next/server';
import { recommendationEngine, type UserContext } from '@/lib/recommendations/IntelligentRecommendationEngine';
import { businessDiscoveryEngine } from '@/lib/discovery/BusinessDiscoveryEngine';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      query,
      location,
      userContext,
      limit = 10,
    } = body;

    // Validation
    if (!query || !location) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['query', 'location'],
        },
        { status: 400 }
      );
    }

    if (!['pune', 'mumbai'].includes(location)) {
      return NextResponse.json(
        { error: 'location must be either "pune" or "mumbai"' },
        { status: 400 }
      );
    }

    console.log(`Generating personalized recommendations for "${query}" in ${location}`);

    // Step 1: Search for businesses
    const businesses = await businessDiscoveryEngine.discoverBusinessesInCity(
      query,
      location,
      Math.min(limit * 2, 20) // Get more results to filter
    );

    if (businesses.length === 0) {
      return NextResponse.json({
        success: true,
        recommendations: [],
        totalAnalyzed: 0,
        contextSummary: 'No businesses found matching query',
        message: 'No results found',
      });
    }

    // Step 2: Build user context
    const context: UserContext = {
      currentLocation: userContext?.currentLocation || {
        latitude: location === 'pune' ? 18.5204 : 19.0760,
        longitude: location === 'pune' ? 73.8567 : 72.8777,
        city: location,
      },
      currentTime: new Date(),
      accessibilityNeeds: userContext?.accessibilityNeeds,
      inclusionPreferences: userContext?.inclusionPreferences,
      culturalPreferences: userContext?.culturalPreferences,
      priceRange: userContext?.priceRange,
      language: userContext?.language || 'en',
      travelMode: userContext?.travelMode || 'transit',
      previousVisits: userContext?.previousVisits,
      favorites: userContext?.favorites,
      ratings: userContext?.ratings,
    };

    // Step 3: Generate recommendations
    const result = await recommendationEngine.recommend(businesses, context, limit);

    return NextResponse.json({
      success: true,
      query,
      location,
      recommendations: result.recommendations.map(rec => ({
        businessId: rec.businessId,
        businessName: rec.businessName,
        overallScore: rec.overallScore,
        breakdown: rec.breakdown,
        reasons: rec.reasons,
        warnings: rec.warnings,
        culturalNotes: rec.culturalNotes,
      })),
      totalAnalyzed: result.totalAnalyzed,
      contextSummary: result.contextSummary,
      timestamp: result.timestamp,
    });
  } catch (error) {
    console.error('Recommendation error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate recommendations',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
