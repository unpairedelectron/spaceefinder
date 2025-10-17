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

// POST /api/spaces/[id]/reviews - Submit a review
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const supabase = getSupabaseClient();

    // Validate required fields
    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Check if user already reviewed this space
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('space_id', params.id)
      .eq('user_id', (session.user as any).id)
      .single();

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this space' },
        { status: 400 }
      );
    }

    // Create the review
    const { data: review, error } = await ((supabase as any)
      .from('reviews')
      .insert({
        space_id: params.id,
        user_id: (session.user as any).id,
        rating: body.rating,
        comment: body.comment || null,
        visit_date: body.visit_date || null,
      })
      .select()
      .single());

    if (error) {
      console.error('Error creating review:', error);
      return NextResponse.json(
        { error: 'Failed to create review' },
        { status: 500 }
      );
    }

    // Handle feature confirmations
    if (body.confirmed_features && Array.isArray(body.confirmed_features)) {
      const confirmations = body.confirmed_features.map((feature: string) => ({
        space_id: params.id,
        user_id: (session.user as any).id,
        feature_name: feature,
        confirmed: true,
      }));

      await (supabase as any)
        .from('feature_confirmations')
        .insert(confirmations);
    }

    // Log activity
    await (supabase as any)
      .from('activity_log')
      .insert({
        user_id: (session.user as any).id,
        activity_type: 'review_submitted',
        space_id: params.id,
        review_id: review.id,
        points_earned: 5,
      });

    // Update space ratings (trigger will handle this in DB)
    
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/spaces/[id]/reviews - Get reviews for a space
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    const { data: reviews, error, count } = await supabase
      .from('reviews')
      .select(`
        *,
        user_profiles (display_name, avatar_url),
        review_photos (url, caption)
      `, { count: 'exact' })
      .eq('space_id', params.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
