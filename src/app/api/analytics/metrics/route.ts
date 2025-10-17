import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AnalyticsEngine } from '@/lib/analytics/AnalyticsEngine';

/**
 * GET /api/analytics/metrics
 * Get comprehensive platform metrics (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const analyticsEngine = new AnalyticsEngine(supabase);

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
    const timeRange = searchParams.get('timeRange') || 'week'; // day, week, month, year

    // Calculate date range
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const [summary, behavior, performance] = await Promise.all([
      analyticsEngine.getMetricsSummary(startDate, now),
      analyticsEngine.getUserBehaviorMetrics(startDate, now),
      analyticsEngine.getPerformanceMetrics(startDate, now),
    ]);

    return NextResponse.json({
      success: true,
      timeRange,
      startDate,
      endDate: now,
      metrics: {
        summary,
        behavior,
        performance,
      },
    });
  } catch (error) {
    console.error('Error in GET /api/analytics/metrics:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
