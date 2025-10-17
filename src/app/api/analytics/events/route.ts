import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AnalyticsEngine, EventType } from '@/lib/analytics/AnalyticsEngine';

/**
 * POST /api/analytics/events
 * Track an analytics event
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const analyticsEngine = new AnalyticsEngine(supabase);

    const body = await request.json();
    const { eventType, userId, sessionId, metadata } = body;

    // Validate event type
    const validEventTypes: EventType[] = [
      'search_performed',
      'provider_viewed',
      'booking_created',
      'booking_cancelled',
      'crisis_detected',
      'crisis_resource_accessed',
      'recommendation_clicked',
      'community_post_created',
      'support_group_joined',
      'telehealth_session_started',
      'telehealth_session_completed',
      'page_view',
      'user_signup',
      'user_login',
    ];

    if (!eventType || !validEventTypes.includes(eventType)) {
      return NextResponse.json(
        { success: false, error: 'Invalid event type' },
        { status: 400 }
      );
    }

    await analyticsEngine.trackEvent({
      eventType,
      userId,
      sessionId,
      metadata,
      timestamp: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/analytics/events:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/analytics/events
 * Get recent analytics events (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication and admin role
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('metadata')
      .eq('id', user.id)
      .single();

    if (!profile || profile.metadata?.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const eventType = searchParams.get('eventType');

    let query = supabase
      .from('analytics_events')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (eventType) {
      query = query.eq('event_type', eventType);
    }

    const { data: events, error } = await query;

    if (error) {
      console.error('Error fetching events:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch events' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      events: events || [],
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error in GET /api/analytics/events:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
