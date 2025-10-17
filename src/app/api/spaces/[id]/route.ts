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

// GET /api/spaces/[id] - Get single space with details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseClient();
    
    // Fetch space with related data
    const { data: space, error } = await supabase
      .from('spaces')
      .select(`
        *,
        space_photos (url, caption, uploaded_by),
        reviews (
          id,
          rating,
          comment,
          created_at,
          user_id,
          user_profiles (display_name, avatar_url)
        )
      `)
      .eq('id', params.id)
      .eq('is_active', true)
      .single();

    if (error || !space) {
      return NextResponse.json(
        { error: 'Space not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(space);
  } catch (error) {
    console.error('Error fetching space:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/spaces/[id] - Update space (owner or submitter only)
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

    const supabase = getSupabaseClient();
    
    // Check if user owns this space
    const { data: existingSpace } = await supabase
      .from('spaces')
      .select('submitted_by')
      .eq('id', params.id)
      .single();

    if (!existingSpace || (existingSpace as any).submitted_by !== (session.user as any).id) {
      return NextResponse.json(
        { error: 'Unauthorized to update this space' },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // Update the space
    const { data: space, error } = await ((supabase as any)
      .from('spaces')
      .update({
        name: body.name,
        description: body.description,
        address: body.address,
        city: body.city,
        state: body.state,
        zip_code: body.zip_code,
        category: body.category,
        subcategory: body.subcategory,
        features: body.features,
        hours: body.hours,
        phone: body.phone,
        website: body.website,
      })
      .eq('id', params.id)
      .select()
      .single());

    if (error) {
      console.error('Error updating space:', error);
      return NextResponse.json(
        { error: 'Failed to update space' },
        { status: 500 }
      );
    }

    return NextResponse.json(space);
  } catch (error) {
    console.error('Error updating space:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/spaces/[id] - Soft delete space (admin only)
export async function DELETE(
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

    const supabase = getSupabaseClient();
    
    // Check if user is admin (you can add an is_admin field to user_profiles)
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('is_admin')
      .eq('id', (session.user as any).id)
      .single();

    if (!userProfile || !(userProfile as any).is_admin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Soft delete by setting is_active to false
    const { error } = await ((supabase as any)
      .from('spaces')
      .update({ is_active: false })
      .eq('id', params.id));

    if (error) {
      console.error('Error deleting space:', error);
      return NextResponse.json(
        { error: 'Failed to delete space' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting space:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
