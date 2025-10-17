import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CommunityEngine } from '@/lib/community/CommunityEngine';

/**
 * POST /api/community/moderate
 * Report or moderate content
 */
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { action, contentType, contentId, reason, moderatorAction } = body;

    // Handle content reporting
    if (action === 'report') {
      if (!contentType || !contentId || !reason) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields: contentType, contentId, reason' },
          { status: 400 }
        );
      }

      const result = await communityEngine.reportContent({
        contentType,
        contentId,
        reportedBy: user.id,
        reason,
      });

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Content reported successfully',
        reportId: result.reportId,
      });
    }

    // Handle moderation actions (requires moderator role)
    if (action === 'moderate') {
      // TODO: Check if user has moderator role
      // For now, we'll allow any authenticated user (update with proper role check)
      
      if (!contentType || !contentId || !moderatorAction) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields: contentType, contentId, moderatorAction' },
          { status: 400 }
        );
      }

      const result = await communityEngine.moderateContent({
        contentType,
        contentId,
        action: moderatorAction,
        moderatorId: user.id,
        reason,
      });

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Content ${moderatorAction} successfully`,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action. Use "report" or "moderate"' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in POST /api/community/moderate:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/community/moderate
 * Get moderation reports (for moderators)
 */
export async function GET(request: NextRequest) {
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

    // TODO: Check if user has moderator role
    // For now, return empty array (implement proper role check)

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || 'pending';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const { data: reports, error } = await supabase
      .from('content_reports')
      .select(`
        *,
        reporter:user_profiles!content_reports_reported_by_fkey(
          id,
          full_name
        ),
        moderator:user_profiles!content_reports_reviewed_by_fkey(
          id,
          full_name
        )
      `)
      .eq('status', status)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      console.error('Error fetching reports:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch reports' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      reports: reports || [],
      page,
      limit,
    });
  } catch (error) {
    console.error('Error in GET /api/community/moderate:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
