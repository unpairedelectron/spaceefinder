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

/**
 * GET /api/reviews
 * Fetch reviews with optional space_id filter
 * Query params: space_id, page, limit
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const spaceId = searchParams.get('space_id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    const supabase = getSupabaseClient();
    
    // Build query
    let query = supabase
      .from('reviews')
      .select(`
        *,
        user_profiles!reviews_user_id_fkey (
          display_name,
          avatar_url
        )
      `, { count: 'exact' })
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Filter by space if provided
    if (spaceId) {
      query = query.eq('space_id', spaceId);
    }

    const { data: reviews, error, count } = await query;

    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { error: 'Failed to fetch reviews', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      reviews: reviews || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Unexpected error in GET /api/reviews:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reviews
 * Create a new review (requires authentication)
 * Body: { space_id, rating, title, comment, photos? }
 */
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

    const userId = (session.user as any).id;
    const body = await request.json();
    
    // Validate required fields
    if (!body.space_id) {
      return NextResponse.json(
        { error: 'space_id is required' },
        { status: 400 }
      );
    }

    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json(
        { error: 'rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    if (!body.comment || body.comment.trim().length < 10) {
      return NextResponse.json(
        { error: 'comment must be at least 10 characters' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // Check if user already reviewed this space
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('space_id', body.space_id)
      .eq('user_id', userId)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this space' },
        { status: 400 }
      );
    }

    // Verify space exists
    const { data: space, error: spaceError } = await supabase
      .from('spaces')
      .select('id')
      .eq('id', body.space_id)
      .single();

    if (spaceError || !space) {
      return NextResponse.json(
        { error: 'Space not found' },
        { status: 404 }
      );
    }

    // Create the review
    const { data: review, error: reviewError } = await supabase
      .from('reviews')
      .insert({
        space_id: body.space_id,
        user_id: userId,
        rating: body.rating,
        title: body.title || null,
        comment: body.comment.trim(),
        photos: body.photos || [],
        status: 'pending', // Reviews start as pending for moderation
      } as any)
      .select()
      .single();

    if (reviewError) {
      console.error('Error creating review:', reviewError);
      return NextResponse.json(
        { error: 'Failed to create review', details: reviewError.message },
        { status: 500 }
      );
    }

    // Update space's average rating
    const { data: allReviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('space_id', body.space_id)
      .eq('status', 'approved');

    if (allReviews && allReviews.length > 0) {
      const averageRating = allReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / allReviews.length;
      
      await supabase
        .from('spaces')
        .update({
          average_rating: averageRating,
          review_count: allReviews.length,
        } as any)
        .eq('id', body.space_id);
    }

    // Log activity and award points
    await supabase
      .from('activity_log')
      .insert({
        user_id: userId,
        activity_type: 'review_submitted',
        space_id: body.space_id,
        points_earned: 5,
      } as any);

    return NextResponse.json(
      {
        review,
        message: 'Review submitted successfully. It will be visible after moderation.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Unexpected error in POST /api/reviews:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/reviews
 * Update review status (admin only)
 * Body: { review_id, status }
 */
export async function PUT(request: NextRequest) {
  try {
    // Check authentication and admin role
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // TODO: Add role check for admin
    // For now, any authenticated user can update (should be restricted in production)

    const body = await request.json();
    
    if (!body.review_id) {
      return NextResponse.json(
        { error: 'review_id is required' },
        { status: 400 }
      );
    }

    if (!['pending', 'approved', 'rejected'].includes(body.status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be pending, approved, or rejected' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    const { data: review, error } = await supabase
      .from('reviews')
      .update({ status: body.status } as any)
      .eq('id', body.review_id)
      .select()
      .single();

    if (error) {
      console.error('Error updating review:', error);
      return NextResponse.json(
        { error: 'Failed to update review', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      review,
      message: `Review ${body.status}`,
    });
  } catch (error) {
    console.error('Unexpected error in PUT /api/reviews:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
