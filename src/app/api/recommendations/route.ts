/**
 * Recommendations API
 * 
 * GET /api/recommendations
 * 
 * Returns personalized provider recommendations
 */

import { NextRequest, NextResponse } from 'next/server';
import { RecommendationEngine, type RecommendationContext } from '@/lib/ai/RecommendationEngine';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Get user context
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Build context from parameters
    const context: RecommendationContext = {
      userId: user?.id,
      urgency: (searchParams.get('urgency') as any) || 'medium',
    };
    
    // Location
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');
    if (lat && lon) {
      context.currentLocation = {
        latitude: parseFloat(lat),
        longitude: parseFloat(lon)
      };
    }
    
    // Preferences
    const specialties = searchParams.get('specialties');
    if (specialties) {
      context.preferredSpecialties = specialties.split(',');
    }
    
    const languages = searchParams.get('languages');
    if (languages) {
      context.preferredLanguages = languages.split(',');
    }
    
    const sessionFormat = searchParams.get('sessionFormat');
    if (sessionFormat) {
      context.sessionFormat = sessionFormat.split(',');
    }
    
    // Price range
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      context.priceRange = {
        min: minPrice ? parseFloat(minPrice) : 0,
        max: maxPrice ? parseFloat(maxPrice) : 10000
      };
    }
    
    // Exclude providers (comma-separated IDs)
    const exclude = searchParams.get('exclude');
    if (exclude) {
      context.excludeProviders = exclude.split(',');
    }
    
    // Limit
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // Get recommendations
    const result = await RecommendationEngine.getRecommendations(context, limit);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Recommendations API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get recommendations', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const context: RecommendationContext = body.context || body;
    const limit = body.limit || 10;
    
    // Get user if authenticated
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user && !context.userId) {
      context.userId = user.id;
    }
    
    const result = await RecommendationEngine.getRecommendations(context, limit);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Recommendations API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get recommendations', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
