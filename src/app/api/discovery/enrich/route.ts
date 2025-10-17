/**
 * Business Discovery API - Enrich Existing Business
 * 
 * POST /api/discovery/enrich
 * Re-enrich an existing business with fresh Google data + AI analysis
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

    console.log(`Enriching business with placeId: ${placeId}`);

    // Refresh business data
    const enrichedBusiness = await businessDiscoveryEngine.refreshBusinessData(placeId, location);

    if (!enrichedBusiness) {
      return NextResponse.json(
        { error: 'Failed to enrich business' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      placeId,
      business: {
        ...enrichedBusiness.databaseFormat,
        metadata: enrichedBusiness.metadata,
        aiProfile: enrichedBusiness.aiProfile,
        googleData: {
          rating: enrichedBusiness.googleData.rating,
          totalReviews: enrichedBusiness.googleData.user_ratings_total,
          priceLevel: enrichedBusiness.googleData.price_level,
        },
      },
    });
  } catch (error) {
    console.error('Business enrichment error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to enrich business data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
