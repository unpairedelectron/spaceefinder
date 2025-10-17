import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
import { processNaturalLanguageQuery, expandSearchQuery } from '@/lib/ai/natural-language-search';
import { analyzeUserContext } from '@/lib/ai/context-analyzer';
import { rankLocationsWithAI, applyEthicalFilters } from '@/lib/ai/location-ranker';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database-types';

// Initialize Supabase client
function getSupabaseClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

/**
 * POST /api/ai/search - AI-powered natural language search
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    
    const { query, location, preferences, accessibilityNeeds } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Build user context
    const userContext = {
      location: location || { lat: 0, lng: 0 },
      time: new Date().toLocaleString(),
      dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
      preferences: preferences || [],
      accessibilityNeeds: accessibilityNeeds || [],
      urgency: body.urgency || 'medium',
    };

    let searchIntent;
    let expandedQuery;
    let contextAnalysis;
    let aiError = null;

    // Try AI-powered search with fallback to basic search
    try {
      // Process natural language query
      searchIntent = await processNaturalLanguageQuery(query, userContext);

      // Expand query for better results
      expandedQuery = await expandSearchQuery(query, userContext);

      // Analyze user context for recommendations
      contextAnalysis = await analyzeUserContext(userContext as any);
    } catch (error) {
      console.error('AI processing error, falling back to basic search:', error);
      aiError = error;
      
      // Fallback to basic search intent
      searchIntent = {
        placeTypes: [],
        timing: { openNow: false },
        rating: undefined,
        features: [],
      };
      expandedQuery = { terms: [query], synonyms: [] };
      contextAnalysis = null;
    }

    // Search database for matching spaces
    const supabase = getSupabaseClient();
    let dbQuery = supabase
      .from('spaces')
      .select('*')
      .eq('is_active', true);

    // Apply basic text search as fallback
    if (query && query.trim()) {
      dbQuery = dbQuery.or(
        `name.ilike.%${query}%,description.ilike.%${query}%,address.ilike.%${query}%`
      );
    }

    // Apply filters from search intent if available
    if (searchIntent.placeTypes && searchIntent.placeTypes.length > 0) {
      dbQuery = dbQuery.in('category', searchIntent.placeTypes);
    }

    if (searchIntent.timing && searchIntent.timing.openNow) {
      // This would require checking hours - simplified for now
      dbQuery = dbQuery.not('hours', 'is', null);
    }

    if (searchIntent.rating) {
      dbQuery = dbQuery.gte('average_rating', searchIntent.rating);
    }

    const { data: spaces, error } = await dbQuery.limit(50);

    if (error) {
      console.error('Error fetching spaces:', error);
      return NextResponse.json(
        { 
          error: 'Failed to search spaces',
          details: error.message,
        },
        { status: 500 }
      );
    }

    if (!spaces || spaces.length === 0) {
      return NextResponse.json({
        results: [],
        intent: searchIntent,
        contextAnalysis,
        message: 'No spaces found matching your criteria. Try broadening your search.',
        fallbackUsed: !!aiError,
      });
    }

    // Calculate distances (simplified - in production, use PostGIS)
    const spacesWithDistance = (spaces || []).map((space: any) => ({
      ...space,
      distance_meters: calculateDistance(
        location?.lat || 0,
        location?.lng || 0,
        0, // Would extract from space.location
        0
      ),
    }));

    let rankedSpaces = spacesWithDistance;
    let filteredSpaces = spacesWithDistance;

    // Try AI ranking with fallback
    try {
      // Rank with AI
      rankedSpaces = await rankLocationsWithAI(
        spacesWithDistance,
        location,
        preferences || [],
        userContext as any
      );

      // Apply ethical filters
      filteredSpaces = await applyEthicalFilters(rankedSpaces, userContext);
    } catch (rankError) {
      console.error('AI ranking error, using basic results:', rankError);
      // Use basic distance-based sorting as fallback
      filteredSpaces = spacesWithDistance.sort((a: any, b: any) => 
        a.distance_meters - b.distance_meters
      );
    }

    // Log search for personalization
    if (session?.user) {
      try {
        await supabase
          .from('activity_log')
          .insert({
            user_id: (session.user as any).id,
            activity_type: 'search_performed',
            points_earned: 0,
          } as any);
      } catch (logError) {
        // Don't fail the request if logging fails
        console.error('Failed to log activity:', logError);
      }
    }

    return NextResponse.json({
      results: filteredSpaces,
      intent: searchIntent,
      expandedQuery,
      contextAnalysis,
      totalResults: filteredSpaces.length,
      aiEnabled: !aiError,
    });
  } catch (error) {
    console.error('AI search error:', error);
    
    // Last resort fallback - return basic error with helpful message
    return NextResponse.json(
      { 
        error: 'Search failed. Please try again or simplify your search terms.',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// Helper function to calculate distance (simplified)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}
