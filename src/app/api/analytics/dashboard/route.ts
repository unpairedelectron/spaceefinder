import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AnalyticsEngine } from '@/lib/analytics/AnalyticsEngine';

/**
 * GET /api/analytics/dashboard
 * Get real-time dashboard data (admin only)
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

    const dashboardData = await analyticsEngine.getDashboardData();

    return NextResponse.json({
      success: true,
      dashboard: dashboardData,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Error in GET /api/analytics/dashboard:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
