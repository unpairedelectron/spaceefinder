import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AnalyticsEngine } from '@/lib/analytics/AnalyticsEngine';

/**
 * GET /api/health
 * Public health check endpoint
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const analyticsEngine = new AnalyticsEngine(supabase);

    const healthCheck = await analyticsEngine.checkSystemHealth();

    // Log health check
    await supabase.from('system_health_checks').insert(
      healthCheck.services.map((service) => ({
        service_name: service.name,
        status: service.status,
        response_time_ms: service.responseTime,
      }))
    );

    const statusCode = healthCheck.status === 'healthy' ? 200 : healthCheck.status === 'degraded' ? 207 : 503;

    return NextResponse.json(
      {
        status: healthCheck.status,
        services: healthCheck.services,
        timestamp: new Date(),
      },
      { status: statusCode }
    );
  } catch (error) {
    console.error('Error in GET /api/health:', error);
    return NextResponse.json(
      {
        status: 'down',
        error: 'Health check failed',
        timestamp: new Date(),
      },
      { status: 503 }
    );
  }
}
