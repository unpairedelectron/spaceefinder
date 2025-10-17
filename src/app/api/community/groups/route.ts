import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CommunityEngine } from '@/lib/community/CommunityEngine';

/**
 * GET /api/community/groups
 * Fetch support groups with filtering
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const communityEngine = new CommunityEngine(supabase);

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category') || undefined;
    const isPrivate = searchParams.get('isPrivate') === 'true' ? true : undefined;

    const groups = await communityEngine.getSupportGroups({
      category,
      isPrivate,
    });

    return NextResponse.json({
      success: true,
      groups,
    });
  } catch (error) {
    console.error('Error in GET /api/community/groups:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/community/groups
 * Create a new support group
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, category, meetingSchedule, isPrivate, maxMembers } = body;

    // Validate input
    if (!name || !description || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: name, description, category' },
        { status: 400 }
      );
    }

    // Create group
    const { data: group, error } = await supabase
      .from('support_groups')
      .insert({
        name,
        description,
        category,
        facilitator_id: user.id,
        meeting_schedule: meetingSchedule,
        is_private: isPrivate || false,
        max_members: maxMembers || 50,
        member_count: 1, // Creator is first member
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating group:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create group' },
        { status: 500 }
      );
    }

    // Add creator as first member
    await supabase
      .from('group_members')
      .insert({
        group_id: group.id,
        user_id: user.id,
        role: 'facilitator',
      });

    return NextResponse.json({
      success: true,
      group,
      message: 'Support group created successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/community/groups:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
