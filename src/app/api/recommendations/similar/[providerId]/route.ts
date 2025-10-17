/**
 * Similar Providers API
 * 
 * GET /api/recommendations/similar/[providerId]
 * 
 * Returns providers similar to the specified one
 */

import { NextRequest, NextResponse } from 'next/server';
import { RecommendationEngine } from '@/lib/ai/RecommendationEngine';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { providerId: string } }
) {
  try {
    const providerId = params.providerId;
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '5');
    
    const similar = await RecommendationEngine.getSimilarProviders(providerId, limit);
    
    return NextResponse.json({
      providerId,
      similar,
      count: similar.length
    });
  } catch (error) {
    console.error('Similar providers API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get similar providers', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
