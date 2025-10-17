import { createClient } from '@/lib/supabase/server';

/**
 * HIPAA Data Retention Service
 * 
 * Manages automated data retention and deletion according to:
 * - HIPAA requirements (minimum 6 years, typically 7)
 * - State-specific requirements (varies by state)
 * - Organization policies
 * 
 * Key retention periods:
 * - Session recordings: 30 days default (configurable)
 * - Session notes: 7 years minimum
 * - Consent forms: 7 years minimum
 * - Audit logs: 7 years minimum
 * - User data: Account lifetime + 7 years post-deletion
 */

export interface RetentionPolicy {
  id: string;
  resource_type: string;
  retention_days: number;
  auto_delete: boolean;
  archive_before_delete: boolean;
  policy_name: string;
  created_at?: string;
  updated_at?: string;
}

export interface RetentionJob {
  id?: string;
  policy_id: string;
  resource_type: string;
  resources_processed: number;
  resources_deleted: number;
  resources_archived: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  started_at?: string;
  completed_at?: string;
  error_message?: string;
}

export class DataRetentionService {
  private static instance: DataRetentionService;

  private constructor() {}

  public static getInstance(): DataRetentionService {
    if (!DataRetentionService.instance) {
      DataRetentionService.instance = new DataRetentionService();
    }
    return DataRetentionService.instance;
  }

  /**
   * Default retention policies
   */
  private readonly DEFAULT_POLICIES: Omit<RetentionPolicy, 'id' | 'created_at' | 'updated_at'>[] = [
    {
      resource_type: 'session_recordings',
      retention_days: 30,
      auto_delete: true,
      archive_before_delete: true,
      policy_name: 'Session Recordings - 30 Days',
    },
    {
      resource_type: 'session_notes',
      retention_days: 2555, // 7 years
      auto_delete: false,
      archive_before_delete: true,
      policy_name: 'Session Notes - 7 Years',
    },
    {
      resource_type: 'consent_forms',
      retention_days: 2555, // 7 years
      auto_delete: false,
      archive_before_delete: true,
      policy_name: 'Consent Forms - 7 Years',
    },
    {
      resource_type: 'audit_logs',
      retention_days: 2555, // 7 years
      auto_delete: false,
      archive_before_delete: true,
      policy_name: 'Audit Logs - 7 Years',
    },
    {
      resource_type: 'analytics_events',
      retention_days: 90,
      auto_delete: true,
      archive_before_delete: false,
      policy_name: 'Analytics Events - 90 Days',
    },
    {
      resource_type: 'performance_logs',
      retention_days: 30,
      auto_delete: true,
      archive_before_delete: false,
      policy_name: 'Performance Logs - 30 Days',
    },
  ];

  /**
   * Initialize retention policies in database
   */
  public async initializeRetentionPolicies(): Promise<void> {
    try {
      const supabase = await createClient();

      for (const policy of this.DEFAULT_POLICIES) {
        const { error } = await supabase
          .from('retention_policies')
          .upsert(
            {
              ...policy,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'resource_type' }
          );

        if (error) {
          console.error(`Failed to initialize policy for ${policy.resource_type}:`, error);
        }
      }

      console.log('Retention policies initialized successfully');
    } catch (error) {
      console.error('Failed to initialize retention policies:', error);
      throw error;
    }
  }

  /**
   * Run retention cleanup for all policies
   */
  public async runRetentionCleanup(): Promise<RetentionJob[]> {
    try {
      const supabase = await createClient();

      // Get all active policies
      const { data: policies, error } = await supabase
        .from('retention_policies')
        .select('*')
        .eq('auto_delete', true);

      if (error) {
        console.error('Failed to fetch retention policies:', error);
        return [];
      }

      const jobs: RetentionJob[] = [];

      for (const policy of policies || []) {
        try {
          const job = await this.runPolicyCleanup(policy);
          jobs.push(job);
        } catch (error) {
          console.error(`Failed to run cleanup for policy ${policy.id}:`, error);
        }
      }

      return jobs;
    } catch (error) {
      console.error('Retention cleanup failed:', error);
      return [];
    }
  }

  /**
   * Run cleanup for a specific policy
   */
  private async runPolicyCleanup(policy: RetentionPolicy): Promise<RetentionJob> {
    const supabase = await createClient();

    const job: RetentionJob = {
      policy_id: policy.id,
      resource_type: policy.resource_type,
      resources_processed: 0,
      resources_deleted: 0,
      resources_archived: 0,
      status: 'running',
      started_at: new Date().toISOString(),
    };

    try {
      // Calculate cutoff date
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - policy.retention_days);

      console.log(`Running cleanup for ${policy.resource_type}, cutoff: ${cutoffDate.toISOString()}`);

      // Process by resource type
      switch (policy.resource_type) {
        case 'session_recordings':
          await this.cleanupSessionRecordings(cutoffDate, job);
          break;
        case 'session_notes':
          await this.cleanupSessionNotes(cutoffDate, job);
          break;
        case 'analytics_events':
          await this.cleanupAnalyticsEvents(cutoffDate, job);
          break;
        case 'performance_logs':
          await this.cleanupPerformanceLogs(cutoffDate, job);
          break;
        default:
          console.warn(`Unknown resource type: ${policy.resource_type}`);
      }

      job.status = 'completed';
      job.completed_at = new Date().toISOString();

      // Save job record
      await supabase.from('retention_jobs').insert(job);

      console.log(`Cleanup completed for ${policy.resource_type}:`, {
        processed: job.resources_processed,
        deleted: job.resources_deleted,
        archived: job.resources_archived,
      });
    } catch (error) {
      console.error(`Cleanup failed for ${policy.resource_type}:`, error);
      job.status = 'failed';
      job.error_message = error instanceof Error ? error.message : 'Unknown error';
      job.completed_at = new Date().toISOString();

      await supabase.from('retention_jobs').insert(job);
    }

    return job;
  }

  /**
   * Cleanup session recordings
   */
  private async cleanupSessionRecordings(cutoffDate: Date, job: RetentionJob): Promise<void> {
    const supabase = await createClient();

    // Get old recordings
    const { data: recordings, error } = await supabase
      .from('telehealth_sessions')
      .select('id, recording_url, created_at')
      .not('recording_url', 'is', null)
      .lt('created_at', cutoffDate.toISOString());

    if (error) {
      throw new Error(`Failed to fetch recordings: ${error.message}`);
    }

    job.resources_processed = recordings?.length || 0;

    for (const recording of recordings || []) {
      try {
        // TODO: Archive to long-term storage (e.g., S3 Glacier) if needed
        // await this.archiveRecording(recording.recording_url);
        
        // Delete recording URL (actual file deletion would happen in storage service)
        const { error: deleteError } = await supabase
          .from('telehealth_sessions')
          .update({ recording_url: null, recording_deleted_at: new Date().toISOString() })
          .eq('id', recording.id);

        if (deleteError) {
          console.error(`Failed to delete recording ${recording.id}:`, deleteError);
        } else {
          job.resources_deleted++;
        }
      } catch (error) {
        console.error(`Error processing recording ${recording.id}:`, error);
      }
    }
  }

  /**
   * Cleanup session notes (archive only, don't delete)
   */
  private async cleanupSessionNotes(cutoffDate: Date, job: RetentionJob): Promise<void> {
    const supabase = await createClient();

    // Session notes should be archived, not deleted
    // Only mark for archival, actual archival happens separately
    const { data: sessions, error } = await supabase
      .from('telehealth_sessions')
      .select('id, created_at')
      .not('notes', 'is', null)
      .lt('created_at', cutoffDate.toISOString())
      .is('archived_at', null);

    if (error) {
      throw new Error(`Failed to fetch session notes: ${error.message}`);
    }

    job.resources_processed = sessions?.length || 0;

    for (const session of sessions || []) {
      try {
        // Mark for archival
        const { error: updateError } = await supabase
          .from('telehealth_sessions')
          .update({ archived_at: new Date().toISOString() })
          .eq('id', session.id);

        if (updateError) {
          console.error(`Failed to mark session ${session.id} for archival:`, updateError);
        } else {
          job.resources_archived++;
        }
      } catch (error) {
        console.error(`Error processing session notes ${session.id}:`, error);
      }
    }
  }

  /**
   * Cleanup analytics events
   */
  private async cleanupAnalyticsEvents(cutoffDate: Date, job: RetentionJob): Promise<void> {
    const supabase = await createClient();

    const { data: events, error } = await supabase
      .from('analytics_events')
      .select('id')
      .lt('created_at', cutoffDate.toISOString());

    if (error) {
      throw new Error(`Failed to fetch analytics events: ${error.message}`);
    }

    job.resources_processed = events?.length || 0;

    if (events && events.length > 0) {
      const ids = events.map(e => e.id);
      const { error: deleteError } = await supabase
        .from('analytics_events')
        .delete()
        .in('id', ids);

      if (deleteError) {
        throw new Error(`Failed to delete analytics events: ${deleteError.message}`);
      }

      job.resources_deleted = events.length;
    }
  }

  /**
   * Cleanup performance logs
   */
  private async cleanupPerformanceLogs(cutoffDate: Date, job: RetentionJob): Promise<void> {
    const supabase = await createClient();

    const { data: logs, error } = await supabase
      .from('performance_logs')
      .select('id')
      .lt('created_at', cutoffDate.toISOString());

    if (error) {
      throw new Error(`Failed to fetch performance logs: ${error.message}`);
    }

    job.resources_processed = logs?.length || 0;

    if (logs && logs.length > 0) {
      const ids = logs.map(l => l.id);
      const { error: deleteError } = await supabase
        .from('performance_logs')
        .delete()
        .in('id', ids);

      if (deleteError) {
        throw new Error(`Failed to delete performance logs: ${deleteError.message}`);
      }

      job.resources_deleted = logs.length;
    }
  }

  /**
   * Get retention policy for a resource type
   */
  public async getRetentionPolicy(resourceType: string): Promise<RetentionPolicy | null> {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('retention_policies')
        .select('*')
        .eq('resource_type', resourceType)
        .single();

      if (error) {
        console.error(`Failed to fetch retention policy for ${resourceType}:`, error);
        return null;
      }

      return data;
    } catch (error) {
      console.error(`Error getting retention policy:`, error);
      return null;
    }
  }

  /**
   * Get retention job history
   */
  public async getRetentionJobHistory(limit: number = 50): Promise<RetentionJob[]> {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('retention_jobs')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Failed to fetch retention job history:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error getting retention job history:', error);
      return [];
    }
  }
}

// Export singleton instance
export default DataRetentionService.getInstance();
