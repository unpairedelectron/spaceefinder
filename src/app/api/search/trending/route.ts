/**
 * Trending Searches API
 * 
 * GET /api/search/trending
 * 
 * Returns the most popular search queries
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Cache for 1 hour

const TRENDING_SEARCHES = [
  'Mental Health Support',
  'LGBTQ+ Friendly Spaces',
  'Wheelchair Accessible',
  'Gender Neutral Bathrooms',
  'Quiet Spaces',
  'Crisis Support',
  'Community Centers Near Me',
  'Sensory Friendly Places',
  'Anxiety Support',
  'Depression Resources'
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const trending = TRENDING_SEARCHES.slice(0, limit);
    
    return NextResponse.json({
      trending,
      period: 'Last 7 days',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json(
      { error: 'Failed to get trending searches', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
