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

// POST /api/users/saved-spaces - Save or unsave a space
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { space_id } = body;

    if (!space_id) {
      return NextResponse.json(
        { error: 'space_id is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // Check if already saved
    const { data: existing } = await supabase
      .from('saved_spaces')
      .select('id')
      .eq('user_id', (session.user as any).id)
      .eq('space_id', space_id)
      .single();

    if (existing) {
      // Unsave
      await supabase
        .from('saved_spaces')
        .delete()
        .eq('id', (existing as any).id);

      return NextResponse.json({ saved: false });
    }

    // Save
    const { error } = await (supabase as any)
      .from('saved_spaces')
      .insert({
        user_id: (session.user as any).id,
        space_id: space_id,
      });

    if (error) {
      console.error('Error saving space:', error);
      return NextResponse.json(
        { error: 'Failed to save space' },
        { status: 500 }
      );
    }

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('Error saving space:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/users/saved-spaces - Get user's saved spaces
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const supabase = getSupabaseClient();
    
    const { data: savedSpaces, error } = await supabase
      .from('saved_spaces')
      .select(`
        *,
        spaces (
          id,
          name,
          address,
          category,
          average_rating,
          space_photos (url)
        )
      `)
      .eq('user_id', (session.user as any).id)
      .order('saved_at', { ascending: false });

    if (error) {
      console.error('Error fetching saved spaces:', error);
      return NextResponse.json(
        { error: 'Failed to fetch saved spaces' },
        { status: 500 }
      );
    }

    return NextResponse.json(savedSpaces);
  } catch (error) {
    console.error('Error fetching saved spaces:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
