/**
 * Business Discovery API - Analyze Place
 * 
 * POST /api/discovery/analyze
 * Deep analysis of a specific place with AI-powered feature extraction
 */

import { NextRequest, NextResponse } from 'next/server';
import { businessDiscoveryEngine } from '@/lib/discovery/BusinessDiscoveryEngine';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { placeId, location } = body;

    if (!placeId || typeof placeId !== 'string') {
      return NextResponse.json(
        { error: 'placeId is required and must be a string' },
        { status: 400 }
      );
    }

    if (!location || !['pune', 'mumbai'].includes(location)) {
      return NextResponse.json(
        { error: 'location must be either "pune" or "mumbai"' },
        { status: 400 }
      );
    }

    console.log(`Analyzing place: ${placeId}`);

    // Discover and analyze business
    const enrichedBusiness = await businessDiscoveryEngine.discoverBusiness(placeId, location);

    if (!enrichedBusiness) {
      return NextResponse.json(
        { error: 'Failed to analyze place' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      placeId,
      analysis: {
        // Basic info
        name: enrichedBusiness.databaseFormat.name,
        category: enrichedBusiness.databaseFormat.category,
        address: enrichedBusiness.databaseFormat.address,
        city: enrichedBusiness.databaseFormat.city,
        
        // AI Analysis
        aiProfile: enrichedBusiness.aiProfile,
        
        // Safety Scoring
        safetyScore: enrichedBusiness.aiProfile?.safetyScore,
        
        // Features
        features: enrichedBusiness.databaseFormat.features,
        accessibility: enrichedBusiness.databaseFormat.accessibility,
        
        // Reviews
        totalReviews: enrichedBusiness.googleData.user_ratings_total,
        rating: enrichedBusiness.googleData.rating,
        
        // Indian Context
        indianContext: enrichedBusiness.aiProfile?.features?.indianContext,
        
        // Metadata
        dataQuality: enrichedBusiness.metadata.dataQuality,
        confidenceScore: enrichedBusiness.metadata.confidenceScore,
        lastUpdated: enrichedBusiness.metadata.lastUpdated,
      },
    });
  } catch (error) {
    console.error('Place analysis error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to analyze place',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
