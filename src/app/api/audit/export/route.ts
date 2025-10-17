import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuditLogger } from '@/lib/security/AuditLogger';

/**
 * POST /api/audit/export
 * 
 * Export audit trail as CSV file
 * Admin-only route
 * 
 * Request Body:
 * {
 *   userId?: string,
 *   resourceType?: string,
 *   action?: string,
 *   startDate?: string (ISO 8601),
 *   endDate?: string (ISO 8601),
 *   limit?: number (max: 10000)
 * }
 * 
 * Returns CSV file download
 */
export async function POST(request: NextRequest) {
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

    // Parse request body
    const body = await request.json();
    const {
      userId,
      resourceType,
      action,
      startDate,
      endDate,
      limit = 10000
    } = body;

    // Validate limit
    if (limit > 10000) {
      return NextResponse.json(
        { error: 'Limit cannot exceed 10,000 records' },
        { status: 400 }
      );
    }

    // Get audit logs
    const auditLogger = AuditLogger.getInstance();
    const logs = await auditLogger.getAuditTrail({
      userId,
      resourceType,
      resourceId: undefined,
      action: action as any,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      limit
    });

    // Convert to CSV
    const csvHeaders = [
      'Timestamp',
      'User ID',
      'Action',
      'Resource Type',
      'Resource ID',
      'IP Address',
      'User Agent',
      'Metadata'
    ];

    const csvRows = logs.map(log => [
      log.created_at,
      log.user_id,
      log.action,
      log.resource_type,
      log.resource_id || '',
      log.ip_address || '',
      log.user_agent || '',
      JSON.stringify(log.metadata || {})
    ]);

    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => 
        row.map(cell => 
          // Escape quotes and wrap in quotes if contains comma
          typeof cell === 'string' && (cell.includes(',') || cell.includes('"'))
            ? `"${cell.replace(/"/g, '""')}"`
            : cell
        ).join(',')
      )
    ].join('\n');

    // Log this export action
    await auditLogger.logAccess(
      'export_phi',
      'audit_logs',
      'export_request',
      user.id,
      { 
        filters: { userId, resourceType, action, startDate, endDate },
        recordCount: logs.length
      },
      request
    );

    // Return CSV file
    const filename = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
    
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store'
      }
    });

  } catch (error) {
    console.error('Error exporting audit trail:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
