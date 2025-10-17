/**
 * Trending Providers API
 * 
 * GET /api/recommendations/trending
 * 
 * Returns trending/popular providers
 */

import { NextRequest, NextResponse } from 'next/server';
import { RecommendationEngine } from '@/lib/ai/RecommendationEngine';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Cache for 1 hour

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const trending = await RecommendationEngine.getTrendingProviders(limit);
    
    return NextResponse.json({
      trending,
      count: trending.length,
      period: 'Last 7 days',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Trending providers API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get trending providers', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
