import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AnalyticsEngine } from '@/lib/analytics/AnalyticsEngine';

/**
 * POST /api/analytics/performance
 * Log performance metrics
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const analyticsEngine = new AnalyticsEngine(supabase);

    const body = await request.json();
    const { metricType, endpoint, duration, errorMessage, metadata } = body;

    // Validate metric type
    const validTypes = ['page_load', 'api_call', 'db_query', 'error'];
    if (!metricType || !validTypes.includes(metricType)) {
      return NextResponse.json(
        { success: false, error: 'Invalid metric type' },
        { status: 400 }
      );
    }

    await analyticsEngine.logPerformance({
      metricType,
      endpoint,
      duration,
      errorMessage,
      metadata,
    });

    return NextResponse.json({
      success: true,
      message: 'Performance metric logged',
    });
  } catch (error) {
    console.error('Error in POST /api/analytics/performance:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
