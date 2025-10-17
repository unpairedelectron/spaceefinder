import { createClient } from '@/lib/supabase/server';

/**
 * HIPAA Audit Logging Service
 * 
 * Logs all access to protected health information (PHI)
 * for compliance with HIPAA Security Rule (45 CFR §164.312(b))
 * 
 * Required audit elements:
 * - User identification
 * - Date and time
 * - Type of event
 * - PHI accessed
 * - Outcome (success/failure)
 */

export interface AuditLogEntry {
  id?: string;
  user_id: string;
  user_email?: string;
  user_role?: string;
  event_type: AuditEventType;
  resource_type: ResourceType;
  resource_id: string;
  action: AuditAction;
  outcome: 'success' | 'failure';
  ip_address?: string;
  user_agent?: string;
  phi_accessed?: boolean;
  details?: Record<string, any>;
  timestamp?: string;
}

export type AuditEventType =
  | 'telehealth_session_access'
  | 'session_notes_view'
  | 'session_notes_edit'
  | 'session_recording_access'
  | 'patient_record_view'
  | 'patient_record_edit'
  | 'consent_form_view'
  | 'consent_form_sign'
  | 'prescription_create'
  | 'prescription_view'
  | 'export_phi'
  | 'delete_phi'
  | 'user_login'
  | 'user_logout'
  | 'failed_auth_attempt'
  | 'permission_denied'
  | 'data_breach_attempt'
  | 'security_alert';

export type ResourceType =
  | 'session'
  | 'notes'
  | 'recording'
  | 'patient'
  | 'consent'
  | 'prescription'
  | 'user'
  | 'system';

export type AuditAction =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'export'
  | 'login'
  | 'logout'
  | 'access_denied';

export class AuditLogger {
  private static instance: AuditLogger;

  private constructor() {}

  public static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger();
    }
    return AuditLogger.instance;
  }

  /**
   * Log an audit event
   */
  public async log(entry: AuditLogEntry): Promise<void> {
    try {
      const supabase = await createClient();

      // Add timestamp if not provided
      if (!entry.timestamp) {
        entry.timestamp = new Date().toISOString();
      }

      // Insert audit log
      const { error } = await supabase.from('audit_logs').insert({
        user_id: entry.user_id,
        user_email: entry.user_email,
        user_role: entry.user_role,
        event_type: entry.event_type,
        resource_type: entry.resource_type,
        resource_id: entry.resource_id,
        action: entry.action,
        outcome: entry.outcome,
        ip_address: entry.ip_address,
        user_agent: entry.user_agent,
        phi_accessed: entry.phi_accessed || false,
        details: entry.details || {},
        timestamp: entry.timestamp,
      });

      if (error) {
        console.error('Failed to write audit log:', error);
        // Don't throw - audit logging failure shouldn't break app
        // But log to monitoring service
        await this.logAuditFailure(entry, error);
      }

      // For critical events, also log to console
      if (this.isCriticalEvent(entry.event_type)) {
        console.warn('CRITICAL AUDIT EVENT:', {
          event: entry.event_type,
          user: entry.user_id,
          resource: entry.resource_id,
          outcome: entry.outcome,
        });
      }
    } catch (error) {
      console.error('Audit logging failed:', error);
      // Log to backup system (e.g., file, external service)
      await this.logAuditFailure(entry, error);
    }
  }

  /**
   * Log telehealth session access
   */
  public async logSessionAccess(
    userId: string,
    sessionId: string,
    action: 'join' | 'view' | 'end',
    outcome: 'success' | 'failure',
    details?: Record<string, any>
  ): Promise<void> {
    await this.log({
      user_id: userId,
      event_type: 'telehealth_session_access',
      resource_type: 'session',
      resource_id: sessionId,
      action: action === 'join' ? 'create' : action === 'end' ? 'delete' : 'read',
      outcome,
      phi_accessed: true,
      details: {
        session_action: action,
        ...details,
      },
    });
  }

  /**
   * Log session notes access
   */
  public async logNotesAccess(
    userId: string,
    sessionId: string,
    action: 'view' | 'edit',
    outcome: 'success' | 'failure',
    details?: Record<string, any>
  ): Promise<void> {
    await this.log({
      user_id: userId,
      event_type: action === 'edit' ? 'session_notes_edit' : 'session_notes_view',
      resource_type: 'notes',
      resource_id: sessionId,
      action: action === 'edit' ? 'update' : 'read',
      outcome,
      phi_accessed: true,
      details,
    });
  }

  /**
   * Log consent form access
   */
  public async logConsentAccess(
    userId: string,
    sessionId: string,
    action: 'view' | 'sign',
    outcome: 'success' | 'failure',
    details?: Record<string, any>
  ): Promise<void> {
    await this.log({
      user_id: userId,
      event_type: action === 'sign' ? 'consent_form_sign' : 'consent_form_view',
      resource_type: 'consent',
      resource_id: sessionId,
      action: action === 'sign' ? 'create' : 'read',
      outcome,
      phi_accessed: true,
      details,
    });
  }

  /**
   * Log PHI export
   */
  public async logPHIExport(
    userId: string,
    resourceType: ResourceType,
    resourceIds: string[],
    outcome: 'success' | 'failure',
    details?: Record<string, any>
  ): Promise<void> {
    await this.log({
      user_id: userId,
      event_type: 'export_phi',
      resource_type: resourceType,
      resource_id: resourceIds.join(','),
      action: 'export',
      outcome,
      phi_accessed: true,
      details: {
        resource_count: resourceIds.length,
        ...details,
      },
    });
  }

  /**
   * Log security alert
   */
  public async logSecurityAlert(
    userId: string,
    alertType: string,
    details: Record<string, any>
  ): Promise<void> {
    await this.log({
      user_id: userId,
      event_type: 'security_alert',
      resource_type: 'system',
      resource_id: 'security',
      action: 'read',
      outcome: 'failure',
      phi_accessed: false,
      details: {
        alert_type: alertType,
        ...details,
      },
    });
  }

  /**
   * Log failed authentication attempt
   */
  public async logFailedAuth(
    email: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await this.log({
      user_id: 'anonymous',
      user_email: email,
      event_type: 'failed_auth_attempt',
      resource_type: 'user',
      resource_id: email,
      action: 'login',
      outcome: 'failure',
      ip_address: ipAddress,
      user_agent: userAgent,
      phi_accessed: false,
    });
  }

  /**
   * Query audit logs for a specific user
   */
  public async getUserAuditLogs(
    userId: string,
    startDate?: Date,
    endDate?: Date,
    limit: number = 100
  ): Promise<AuditLogEntry[]> {
    try {
      const supabase = await createClient();

      let query = supabase
        .from('audit_logs')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (startDate) {
        query = query.gte('timestamp', startDate.toISOString());
      }

      if (endDate) {
        query = query.lte('timestamp', endDate.toISOString());
      }

      const { data, error } = await query;

      if (error) {
        console.error('Failed to query audit logs:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Audit log query failed:', error);
      return [];
    }
  }

  /**
   * Query audit logs for PHI access
   */
  public async getPHIAccessLogs(
    resourceType: ResourceType,
    resourceId: string,
    limit: number = 50
  ): Promise<AuditLogEntry[]> {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('resource_type', resourceType)
        .eq('resource_id', resourceId)
        .eq('phi_accessed', true)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Failed to query PHI access logs:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('PHI access log query failed:', error);
      return [];
    }
  }

  /**
   * Get audit trail with filters
   */
  public async getAuditTrail(filters: {
    userId?: string;
    resourceType?: string;
    resourceId?: string;
    action?: AuditAction;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<AuditLogEntry[]> {
    try {
      const supabase = await createClient();
      const { userId, resourceType, resourceId, action, startDate, endDate, limit = 100, offset = 0 } = filters;

      let query = supabase
        .from('audit_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .range(offset, offset + limit - 1);

      if (userId) query = query.eq('user_id', userId);
      if (resourceType) query = query.eq('resource_type', resourceType);
      if (resourceId) query = query.eq('resource_id', resourceId);
      if (action) query = query.eq('action', action);
      if (startDate) query = query.gte('timestamp', startDate.toISOString());
      if (endDate) query = query.lte('timestamp', endDate.toISOString());

      const { data, error } = await query;

      if (error) {
        console.error('Failed to get audit trail:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Failed to fetch audit trail:', error);
      return [];
    }
  }

  /**
   * Get audit log statistics
   */
  public async getAuditStats(
    startDate: Date,
    endDate: Date
  ): Promise<{
    totalEvents: number;
    phiAccess: number;
    failedEvents: number;
    criticalEvents: number;
    uniqueUsers: number;
  }> {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .gte('timestamp', startDate.toISOString())
        .lte('timestamp', endDate.toISOString());

      if (error) {
        console.error('Failed to get audit stats:', error);
        return {
          totalEvents: 0,
          phiAccess: 0,
          failedEvents: 0,
          criticalEvents: 0,
          uniqueUsers: 0,
        };
      }

      const logs = data || [];
      const uniqueUsers = new Set(logs.map((log: any) => log.user_id));

      return {
        totalEvents: logs.length,
        phiAccess: logs.filter((log: any) => log.phi_accessed).length,
        failedEvents: logs.filter((log: any) => log.outcome === 'failure').length,
        criticalEvents: logs.filter((log: any) => this.isCriticalEvent(log.event_type)).length,
        uniqueUsers: uniqueUsers.size,
      };
    } catch (error) {
      console.error('Failed to calculate audit stats:', error);
      return {
        totalEvents: 0,
        phiAccess: 0,
        failedEvents: 0,
        criticalEvents: 0,
        uniqueUsers: 0,
      };
    }
  }

  /**
   * Check if event type is critical
   */
  private isCriticalEvent(eventType: AuditEventType): boolean {
    return [
      'export_phi',
      'delete_phi',
      'data_breach_attempt',
      'security_alert',
      'failed_auth_attempt',
      'permission_denied',
    ].includes(eventType);
  }

  /**
   * Log audit logging failure to backup system
   */
  private async logAuditFailure(entry: AuditLogEntry, error: any): Promise<void> {
    // In production, send to external logging service (e.g., CloudWatch, DataDog)
    console.error('AUDIT LOG FAILURE:', {
      entry,
      error: error.message || error,
      timestamp: new Date().toISOString(),
    });

    // TODO: Implement backup logging (e.g., write to file, send to external service)
  }
}

// Export singleton instance
export default AuditLogger.getInstance();
