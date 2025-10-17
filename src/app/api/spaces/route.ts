import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database-types';

// Initialize Supabase client
function getSupabaseClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// GET /api/spaces - List spaces with filtering, search, and pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category');
    const features = searchParams.get('features')?.split(',') || [];
    const minRating = searchParams.get('minRating') ? parseFloat(searchParams.get('minRating')!) : undefined;
    const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : undefined;
    const lng = searchParams.get('lng') ? parseFloat(searchParams.get('lng')!) : undefined;
    const radius = searchParams.get('radius') ? parseFloat(searchParams.get('radius')!) : undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const supabase = getSupabaseClient();
    
    // Build query
    let query = supabase
      .from('spaces')
      .select('*, space_photos(url, caption)', { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (minRating) {
      query = query.gte('average_rating', minRating);
    }

    // Execute query
    const { data: spaces, error, count } = await query;

    if (error) {
      console.error('Error fetching spaces:', error);
      return NextResponse.json(
        { error: 'Failed to fetch spaces' },
        { status: 500 }
      );
    }

    // Filter by features (JSONB contains)
    let filteredSpaces = spaces || [];
    if (features.length > 0) {
      filteredSpaces = filteredSpaces.filter((space: any) => {
        const spaceFeatures = space.features as Record<string, boolean> || {};
        return features.every(feature => spaceFeatures[feature] === true);
      });
    }

    return NextResponse.json({
      spaces: filteredSpaces,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/spaces - Create a new space (authenticated users only)
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['name', 'address', 'category', 'latitude', 'longitude'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const supabase = getSupabaseClient();

    // Create the space
    const { data: space, error } = await supabase
      .from('spaces')
      .insert({
        name: body.name,
        description: body.description || null,
        address: body.address,
        city: body.city || null,
        state: body.state || null,
        zip_code: body.zip_code || null,
        country: body.country || 'USA',
        category: body.category,
        subcategory: body.subcategory || null,
        location: `POINT(${body.longitude} ${body.latitude})` as any,
        features: body.features || {},
        hours: body.hours || {},
        phone: body.phone || null,
        website: body.website || null,
        submitted_by: (session.user as any).id,
      } as any)
      .select()
      .single();

    if (error) {
      console.error('Error creating space:', error);
      return NextResponse.json(
        { error: 'Failed to create space' },
        { status: 500 }
      );
    }

    // Log activity
    await supabase
      .from('activity_log')
      .insert({
        user_id: (session.user as any).id,
        activity_type: 'space_submitted',
        space_id: (space as any).id,
        points_earned: 10,
      } as any);

    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
