import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database-types';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET /api/spaces/featured
 * Fetch featured spaces for homepage
 * Returns top-rated, verified spaces with photos
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '6');

    // Fetch top-rated spaces with good reviews
    const { data: spaces, error } = await supabase
      .from('spaces')
      .select(`
        *,
        reviews (
          rating,
          comment
        )
      `)
      .eq('is_active', true)
      .eq('is_verified', true)
      .not('photos', 'is', null)
      .gte('average_rating', 4.0)
      .order('average_rating', { ascending: false })
      .order('review_count', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching featured spaces:', error);
      
      // Fallback: return any active spaces if featured query fails
      const { data: fallbackSpaces } = await supabase
        .from('spaces')
        .select('*')
        .eq('is_active', true)
        .limit(limit);

      return NextResponse.json({
        spaces: fallbackSpaces || [],
        count: fallbackSpaces?.length || 0,
        isFallback: true,
      });
    }

    return NextResponse.json({
      spaces: spaces || [],
      count: spaces?.length || 0,
      isFallback: false,
    });
  } catch (error) {
    console.error('Unexpected error in GET /api/spaces/featured:', error);
    
    // Return empty array on error instead of failing
    return NextResponse.json({
      spaces: [],
      count: 0,
      error: 'Failed to fetch featured spaces',
    });
  }
}
