import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuditLogger } from '@/lib/security/AuditLogger';

/**
 * GET /api/audit/trail
 * 
 * Retrieve paginated audit trail with filtering
 * Admin-only route
 * 
 * Query Parameters:
 * - userId: Filter by specific user
 * - resourceType: Filter by resource type (e.g., 'session', 'post', 'note')
 * - resourceId: Filter by specific resource ID
 * - action: Filter by action type (view_phi, update_phi, etc.)
 * - startDate: Filter records after this date (ISO 8601)
 * - endDate: Filter records before this date (ISO 8601)
 * - page: Page number (default: 1)
 * - limit: Records per page (default: 100, max: 1000)
 * 
 * Returns:
 * {
 *   logs: AuditLog[],
 *   pagination: {
 *     page: number,
 *     limit: number,
 *     total: number,
 *     totalPages: number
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
    const userId = searchParams.get('userId') || undefined;
    const resourceType = searchParams.get('resourceType') || undefined;
    const resourceId = searchParams.get('resourceId') || undefined;
    const action = searchParams.get('action') || undefined;
    const startDate = searchParams.get('startDate') 
      ? new Date(searchParams.get('startDate')!) 
      : undefined;
    const endDate = searchParams.get('endDate') 
      ? new Date(searchParams.get('endDate')!) 
      : undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(
      parseInt(searchParams.get('limit') || '100', 10),
      1000 // Max limit
    );

    // Validate page and limit
    if (page < 1 || limit < 1) {
      return NextResponse.json(
        { error: 'Invalid page or limit parameter' },
        { status: 400 }
      );
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get audit logs using AuditLogger
    const auditLogger = AuditLogger.getInstance();
    const logs = await auditLogger.getAuditTrail({
      userId,
      resourceType,
      resourceId,
      action: action as any,
      startDate,
      endDate,
      limit,
      offset
    });

    // Get total count for pagination
    let query = supabase
      .from('audit_logs')
      .select('*', { count: 'exact', head: true });

    if (userId) query = query.eq('user_id', userId);
    if (resourceType) query = query.eq('resource_type', resourceType);
    if (resourceId) query = query.eq('resource_id', resourceId);
    if (action) query = query.eq('action', action);
    if (startDate) query = query.gte('timestamp', startDate.toISOString());
    if (endDate) query = query.lte('timestamp', endDate.toISOString());

    const { count } = await query;
    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    // Log this audit trail access
    await auditLogger.log({
      user_id: user.id,
      event_type: 'export_phi',
      resource_type: 'system',
      resource_id: 'audit_trail_query',
      action: 'read',
      outcome: 'success',
      details: { filters: { userId, resourceType, resourceId, action, startDate, endDate } }
    });

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Error fetching audit trail:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
