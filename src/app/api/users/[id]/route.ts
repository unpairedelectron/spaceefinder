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

// GET /api/users/[id] - Get user profile
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseClient();
    
    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select(`
        *,
        user_achievements (
          achievement_id,
          earned_at,
          achievements (
            name,
            description,
            icon,
            points_required
          )
        )
      `)
      .eq('id', params.id)
      .single();

    if (error || !profile) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get user stats using PostgreSQL function
    const { data: stats } = await supabase.rpc('calculate_user_stats', {
      p_user_id: params.id
    }) as any;

    return NextResponse.json({
      ...profile,
      stats: stats || {},
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/users/[id] - Update own profile
export async function PUT(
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

    // Check if user is updating their own profile
    if ((session.user as any).id !== params.id) {
      return NextResponse.json(
        { error: 'Unauthorized to update this profile' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const supabase = getSupabaseClient();
    
    // Update profile
    const { data: profile, error } = await ((supabase as any)
      .from('user_profiles')
      .update({
        display_name: body.display_name,
        bio: body.bio,
        avatar_url: body.avatar_url,
        location: body.location,
        pronouns: body.pronouns,
      })
      .eq('id', params.id)
      .select()
      .single());

    if (error) {
      console.error('Error updating profile:', error);
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      );
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
