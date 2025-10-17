import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CommunityEngine } from '@/lib/community/CommunityEngine';

/**
 * POST /api/community/groups/[groupId]/join
 * Join a support group
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const supabase = createClient();
    const communityEngine = new CommunityEngine(supabase);

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { groupId } = params;

    const result = await communityEngine.joinSupportGroup(groupId, user.id);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully joined support group',
    });
  } catch (error) {
    console.error('Error in POST /api/community/groups/[groupId]/join:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/community/groups/[groupId]/join
 * Leave a support group
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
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

    const { groupId } = params;

    // Check if user is a member
    const { data: membership } = await supabase
      .from('group_members')
      .select('role')
      .eq('group_id', groupId)
      .eq('user_id', user.id)
      .single();

    if (!membership) {
      return NextResponse.json(
        { success: false, error: 'Not a member of this group' },
        { status: 400 }
      );
    }

    // Prevent facilitator from leaving (they must transfer or delete group)
    if (membership.role === 'facilitator') {
      return NextResponse.json(
        { success: false, error: 'Facilitators must transfer ownership before leaving' },
        { status: 400 }
      );
    }

    // Remove membership
    const { error } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Failed to leave group' },
        { status: 500 }
      );
    }

    // Decrement member count
    await supabase.rpc('decrement_group_members', { group_id: groupId });

    return NextResponse.json({
      success: true,
      message: 'Successfully left support group',
    });
  } catch (error) {
    console.error('Error in DELETE /api/community/groups/[groupId]/join:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
