import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuditLogger } from '@/lib/security/AuditLogger';

/**
 * GET /api/audit/breaches
 * 
 * Retrieve data breach incidents from audit logs
 * Admin-only route
 * 
 * Query Parameters:
 * - severity: Filter by severity (low, medium, high, critical)
 * - startDate: Filter records after this date (ISO 8601)
 * - endDate: Filter records before this date (ISO 8601)
 * - page: Page number (default: 1)
 * - limit: Records per page (default: 50, max: 500)
 * 
 * Returns:
 * {
 *   breaches: AuditLog[],
 *   pagination: {
 *     page: number,
 *     limit: number,
 *     total: number,
 *     totalPages: number
 *   },
 *   summary: {
 *     total: number,
 *     bySeverity: {
 *       low: number,
 *       medium: number,
 *       high: number,
 *       critical: number
 *     },
 *     last30Days: number
 *   }
 * }
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const severity = searchParams.get('severity') as 'low' | 'medium' | 'high' | 'critical' | null;
    const startDate = searchParams.get('startDate') 
      ? new Date(searchParams.get('startDate')!) 
      : undefined;
    const endDate = searchParams.get('endDate') 
      ? new Date(searchParams.get('endDate')!) 
      : undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(
      parseInt(searchParams.get('limit') || '50', 10),
      500
    );

    // Validate parameters
    if (page < 1 || limit < 1) {
      return NextResponse.json(
        { error: 'Invalid page or limit parameter' },
        { status: 400 }
      );
    }

    if (severity && !['low', 'medium', 'high', 'critical'].includes(severity)) {
      return NextResponse.json(
        { error: 'Invalid severity level' },
        { status: 400 }
      );
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Query breaches (looking for data_breach_attempt event type)
    let query = supabase
      .from('audit_logs')
      .select('*')
      .eq('event_type', 'data_breach_attempt')
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1);

    if (severity) {
      query = query.eq('details->severity', severity);
    }
    if (startDate) {
      query = query.gte('timestamp', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('timestamp', endDate.toISOString());
    }

    const { data: breaches, error: queryError } = await query;

    if (queryError) {
      console.error('Error querying breaches:', queryError);
      return NextResponse.json(
        { error: 'Failed to fetch breaches' },
        { status: 500 }
      );
    }

    // Get total count
    let countQuery = supabase
      .from('audit_logs')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', 'data_breach_attempt');

    if (severity) {
      countQuery = countQuery.eq('details->severity', severity);
    }
    if (startDate) {
      countQuery = countQuery.gte('timestamp', startDate.toISOString());
    }
    if (endDate) {
      countQuery = countQuery.lte('timestamp', endDate.toISOString());
    }

    const { count } = await countQuery;
    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    // Get summary statistics
    const { data: allBreaches } = await supabase
      .from('audit_logs')
      .select('details, timestamp')
      .eq('event_type', 'data_breach_attempt');

    const summary = {
      total: allBreaches?.length || 0,
      bySeverity: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0
      },
      last30Days: 0
    };

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    allBreaches?.forEach((breach: any) => {
      const sev = breach.details?.severity;
      if (sev && ['low', 'medium', 'high', 'critical'].includes(sev)) {
        summary.bySeverity[sev as keyof typeof summary.bySeverity]++;
      }

      const breachDate = new Date(breach.timestamp);
      if (breachDate >= thirtyDaysAgo) {
        summary.last30Days++;
      }
    });

    // Log this breach data access
    const auditLogger = AuditLogger.getInstance();
    await auditLogger.log({
      user_id: user.id,
      event_type: 'export_phi',
      resource_type: 'system',
      resource_id: 'breaches_query',
      action: 'read',
      outcome: 'success',
      details: { filters: { severity, startDate, endDate } }
    });

    return NextResponse.json({
      breaches: breaches || [],
      pagination: {
        page,
        limit,
        total,
        totalPages
      },
      summary
    });

  } catch (error) {
    console.error('Error fetching breaches:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
