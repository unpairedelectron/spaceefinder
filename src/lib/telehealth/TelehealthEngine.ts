/**
 * TelehealthEngine
 * 
 * Comprehensive telehealth session management system with:
 * - Video session creation and management
 * - Daily.co integration for WebRTC video
 * - Session recording with consent
 * - HIPAA compliance features
 * - Waiting room functionality
 * - Session notes and documentation
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/types/supabase';

// Daily.co API types
interface DailyRoomConfig {
  name?: string;
  privacy: 'public' | 'private';
  properties: {
    enable_chat: boolean;
    enable_screenshare: boolean;
    enable_recording?: 'cloud' | 'local';
    max_participants: number;
    enable_knocking: boolean;
    enable_prejoin_ui: boolean;
    start_video_off: boolean;
    start_audio_off: boolean;
    exp?: number; // Expiration timestamp
  };
}

interface DailyRoom {
  id: string;
  name: string;
  url: string;
  api_created: boolean;
  privacy: string;
  config: DailyRoomConfig['properties'];
  created_at: string;
}

interface SessionParticipant {
  userId: string;
  role: 'provider' | 'client';
  joinedAt?: Date;
  leftAt?: Date;
}

interface TelehealthSession {
  id: string;
  appointmentId: string;
  providerId: string;
  clientId: string;
  roomName: string;
  roomUrl: string;
  status: 'scheduled' | 'waiting' | 'in-progress' | 'completed' | 'cancelled';
  scheduledStartTime: Date;
  scheduledEndTime: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  recordingEnabled: boolean;
  recordingConsent: {
    provider: boolean;
    client: boolean;
  };
  participants: SessionParticipant[];
  sessionNotes?: string;
  createdAt: Date;
}

type TelehealthSessionRow = {
  id: string;
  appointment_id: string;
  provider_id: string;
  client_id: string;
  room_name: string;
  room_url: string;
  status: TelehealthSession['status'];
  scheduled_start_time: string;
  scheduled_end_time: string;
  actual_start_time: string | null;
  actual_end_time: string | null;
  recording_enabled: boolean;
  recording_consent: TelehealthSession['recordingConsent'] | null;
  participants: SessionParticipant[] | null;
  session_notes: string | null;
  created_at: string;
};

export class TelehealthEngine {
  private dailyApiKey: string;
  private dailyApiUrl = 'https://api.daily.co/v1';

  constructor(private supabase: SupabaseClient<Database>) {
    this.dailyApiKey = process.env.DAILY_API_KEY || '';
    
    if (!this.dailyApiKey) {
      console.warn('DAILY_API_KEY not configured. Telehealth features will be limited.');
    }
  }

  /**
   * Create a new telehealth session for an appointment
   */
  async createSession(params: {
    appointmentId: string;
    providerId: string;
    clientId: string;
    scheduledStartTime: Date;
    duration: number; // in minutes
    recordingEnabled?: boolean;
  }): Promise<{
    success: boolean;
    session?: TelehealthSession;
    error?: string;
  }> {
    try {
      const { appointmentId, providerId, clientId, scheduledStartTime, duration, recordingEnabled = false } = params;

      // Create Daily.co room
      const roomConfig: DailyRoomConfig = {
        privacy: 'private',
        properties: {
          enable_chat: true,
          enable_screenshare: true,
          enable_recording: recordingEnabled ? 'cloud' : undefined,
          max_participants: 2, // Provider + Client
          enable_knocking: true,
          enable_prejoin_ui: true,
          start_video_off: false,
          start_audio_off: true,
          exp: Math.floor(new Date(scheduledStartTime).getTime() / 1000) + (duration * 60) + 900, // 15 min buffer
        },
      };

      const room = await this.createDailyRoom(roomConfig);

      if (!room) {
        return {
          success: false,
          error: 'Failed to create video room',
        };
      }

      // Create session in database
      const scheduledEndTime = new Date(scheduledStartTime.getTime() + duration * 60000);
      
      const { data: session, error: dbError } = await this.supabase
        .from('telehealth_sessions')
        .insert({
          appointment_id: appointmentId,
          provider_id: providerId,
          client_id: clientId,
          room_name: room.name,
          room_url: room.url,
          status: 'scheduled',
          scheduled_start_time: scheduledStartTime.toISOString(),
          scheduled_end_time: scheduledEndTime.toISOString(),
          recording_enabled: recordingEnabled,
          recording_consent: {
            provider: false,
            client: false,
          },
        })
        .select()
        .single();

      if (dbError) {
        console.error('Error creating session in database:', dbError);
        // Clean up Daily room
        await this.deleteDailyRoom(room.name);
        return {
          success: false,
          error: 'Failed to save session',
        };
      }

      return {
        success: true,
        session: this.mapDatabaseSessionToSession(session),
      };
    } catch (error) {
      console.error('Error creating telehealth session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get session details
   */
  async getSession(sessionId: string): Promise<TelehealthSession | null> {
    try {
      const { data: session, error } = await this.supabase
        .from('telehealth_sessions')
        .select(`
          *,
          provider:mental_health_providers!telehealth_sessions_provider_id_fkey(id, business_name),
          client:user_profiles!telehealth_sessions_client_id_fkey(id, display_name)
        `)
        .eq('id', sessionId)
        .single();

      if (error || !session) {
        return null;
      }

      return this.mapDatabaseSessionToSession(session);
    } catch (error) {
      console.error('Error fetching session:', error);
      return null;
    }
  }

  /**
   * Join a session (update status and participant info)
   */
  async joinSession(sessionId: string, userId: string, role: 'provider' | 'client'): Promise<{
    success: boolean;
    roomUrl?: string;
    token?: string;
    error?: string;
  }> {
    try {
      const session = await this.getSession(sessionId);

      if (!session) {
        return {
          success: false,
          error: 'Session not found',
        };
      }

      // Verify user is authorized
      const isAuthorized = 
        (role === 'provider' && session.providerId === userId) ||
        (role === 'client' && session.clientId === userId);

      if (!isAuthorized) {
        return {
          success: false,
          error: 'Not authorized to join this session',
        };
      }

      // Check if session is in valid state
      if (session.status === 'completed' || session.status === 'cancelled') {
        return {
          success: false,
          error: 'Session is no longer active',
        };
      }

      // Generate meeting token with Daily.co
      const token = await this.createMeetingToken(session.roomName, {
        user_name: role === 'provider' ? 'Provider' : 'Client',
        is_owner: role === 'provider',
      });

      // Update session status
      let newStatus = session.status;
      if (session.status === 'scheduled') {
        newStatus = 'waiting';
      } else if (session.status === 'waiting' && role === 'provider') {
        newStatus = 'in-progress';
      }

      // Update participant info
      const participants = session.participants || [];
      const existingParticipant = participants.find(p => p.userId === userId);
      
      if (!existingParticipant) {
        participants.push({
          userId,
          role,
          joinedAt: new Date(),
        });
      }

      await this.supabase
        .from('telehealth_sessions')
        .update({
          status: newStatus,
          participants,
          actual_start_time: newStatus === 'in-progress' && !session.actualStartTime 
            ? new Date().toISOString() 
            : session.actualStartTime,
        })
        .eq('id', sessionId);

      return {
        success: true,
        roomUrl: session.roomUrl,
        token: token ?? undefined,
      };
    } catch (error) {
      console.error('Error joining session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * End a session
   */
  async endSession(sessionId: string, providerId: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const session = await this.getSession(sessionId);

      if (!session) {
        return {
          success: false,
          error: 'Session not found',
        };
      }

      // Verify provider
      if (session.providerId !== providerId) {
        return {
          success: false,
          error: 'Only the provider can end the session',
        };
      }

      // Update session
      await this.supabase
        .from('telehealth_sessions')
        .update({
          status: 'completed',
          actual_end_time: new Date().toISOString(),
        })
        .eq('id', sessionId);

      // Clean up Daily room (optional - rooms auto-expire)
      // await this.deleteDailyRoom(session.roomName);

      return {
        success: true,
      };
    } catch (error) {
      console.error('Error ending session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Update recording consent
   */
  async updateRecordingConsent(
    sessionId: string,
    userId: string,
    role: 'provider' | 'client',
    consent: boolean
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const session = await this.getSession(sessionId);

      if (!session) {
        return {
          success: false,
          error: 'Session not found',
        };
      }

      const recordingConsent = session.recordingConsent || { provider: false, client: false };
      recordingConsent[role] = consent;

      await this.supabase
        .from('telehealth_sessions')
        .update({
          recording_consent: recordingConsent,
        })
        .eq('id', sessionId);

      return {
        success: true,
      };
    } catch (error) {
      console.error('Error updating recording consent:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Add session notes (provider only)
   */
  async addSessionNotes(
    sessionId: string,
    providerId: string,
    notes: string
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const session = await this.getSession(sessionId);

      if (!session) {
        return {
          success: false,
          error: 'Session not found',
        };
      }

      if (session.providerId !== providerId) {
        return {
          success: false,
          error: 'Only the provider can add session notes',
        };
      }

      // In production, notes should be encrypted
      await this.supabase
        .from('session_notes')
        .insert({
          session_id: sessionId,
          provider_id: providerId,
          content: notes,
          encrypted: false, // TODO: Implement encryption
        });

      return {
        success: true,
      };
    } catch (error) {
      console.error('Error adding session notes:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get provider's session history
   */
  async getProviderSessions(
    providerId: string,
    options: {
      status?: TelehealthSession['status'];
      limit?: number;
      offset?: number;
    } = {}
  ): Promise<TelehealthSession[]> {
    try {
      const { status, limit = 20, offset = 0 } = options;

      let query = this.supabase
        .from('telehealth_sessions')
        .select(`
          *,
          client:user_profiles!telehealth_sessions_client_id_fkey(id, display_name)
        `)
        .eq('provider_id', providerId)
        .order('scheduled_start_time', { ascending: false })
        .range(offset, offset + limit - 1);

      if (status) {
        query = query.eq('status', status);
      }

      const { data: sessions, error } = await query;

      if (error) {
        console.error('Error fetching provider sessions:', error);
        return [];
      }

      return (sessions || []).map(this.mapDatabaseSessionToSession);
    } catch (error) {
      console.error('Error in getProviderSessions:', error);
      return [];
    }
  }

  /**
   * Get client's session history
   */
  async getClientSessions(
    clientId: string,
    options: {
      status?: TelehealthSession['status'];
      limit?: number;
      offset?: number;
    } = {}
  ): Promise<TelehealthSession[]> {
    try {
      const { status, limit = 20, offset = 0 } = options;

      let query = this.supabase
        .from('telehealth_sessions')
        .select(`
          *,
          provider:mental_health_providers!telehealth_sessions_provider_id_fkey(id, business_name)
        `)
        .eq('client_id', clientId)
        .order('scheduled_start_time', { ascending: false })
        .range(offset, offset + limit - 1);

      if (status) {
        query = query.eq('status', status);
      }

      const { data: sessions, error } = await query;

      if (error) {
        console.error('Error fetching client sessions:', error);
        return [];
      }

      return (sessions || []).map(this.mapDatabaseSessionToSession);
    } catch (error) {
      console.error('Error in getClientSessions:', error);
      return [];
    }
  }

  // ==========================================
  // DAILY.CO API INTEGRATION
  // ==========================================

  /**
   * Create a Daily.co video room
   */
  private async createDailyRoom(config: DailyRoomConfig): Promise<DailyRoom | null> {
    try {
      if (!this.dailyApiKey) {
        // Fallback for development: return mock room
        return {
          id: 'mock-room-' + Date.now(),
          name: 'mock-room-' + Date.now(),
          url: 'https://example.daily.co/mock-room',
          api_created: true,
          privacy: config.privacy,
          config: config.properties,
          created_at: new Date().toISOString(),
        };
      }

      const response = await fetch(`${this.dailyApiUrl}/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.dailyApiKey}`,
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Daily.co API error:', error);
        return null;
      }

      const room: DailyRoom = await response.json();
      return room;
    } catch (error) {
      console.error('Error creating Daily room:', error);
      return null;
    }
  }

  /**
   * Create a meeting token for a participant
   */
  private async createMeetingToken(
    roomName: string,
    options: {
      user_name: string;
      is_owner: boolean;
    }
  ): Promise<string | null> {
    try {
      if (!this.dailyApiKey) {
        // Fallback for development
        return 'mock-token-' + Date.now();
      }

      const response = await fetch(`${this.dailyApiUrl}/meeting-tokens`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.dailyApiKey}`,
        },
        body: JSON.stringify({
          properties: {
            room_name: roomName,
            user_name: options.user_name,
            is_owner: options.is_owner,
            enable_recording: options.is_owner ? 'cloud' : undefined,
          },
        }),
      });

      if (!response.ok) {
        console.error('Daily.co token creation error');
        return null;
      }

      const { token } = await response.json();
      return token;
    } catch (error) {
      console.error('Error creating meeting token:', error);
      return null;
    }
  }

  /**
   * Delete a Daily.co room
   */
  private async deleteDailyRoom(roomName: string): Promise<boolean> {
    try {
      if (!this.dailyApiKey) {
        return true; // Mock success
      }

      const response = await fetch(`${this.dailyApiUrl}/rooms/${roomName}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.dailyApiKey}`,
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Error deleting Daily room:', error);
      return false;
    }
  }

  // ==========================================
  // UTILITY METHODS
  // ==========================================

  /**
   * Map database session to TelehealthSession type
   */
  private mapDatabaseSessionToSession(dbSession: TelehealthSessionRow): TelehealthSession {
    return {
      id: dbSession.id,
      appointmentId: dbSession.appointment_id,
      providerId: dbSession.provider_id,
      clientId: dbSession.client_id,
      roomName: dbSession.room_name,
      roomUrl: dbSession.room_url,
      status: dbSession.status,
      scheduledStartTime: new Date(dbSession.scheduled_start_time),
      scheduledEndTime: new Date(dbSession.scheduled_end_time),
      actualStartTime: dbSession.actual_start_time ? new Date(dbSession.actual_start_time) : undefined,
      actualEndTime: dbSession.actual_end_time ? new Date(dbSession.actual_end_time) : undefined,
      recordingEnabled: dbSession.recording_enabled,
      recordingConsent: dbSession.recording_consent ?? { provider: false, client: false },
      participants: dbSession.participants ?? [],
      sessionNotes: dbSession.session_notes ?? undefined,
      createdAt: new Date(dbSession.created_at),
    };
  }

  /**
   * Validate session timing (not too early or late)
   */
  isSessionJoinable(session: TelehealthSession): {
    joinable: boolean;
    reason?: string;
  } {
    const now = new Date();
    const startTime = session.scheduledStartTime;
    const endTime = session.scheduledEndTime;

    // Can join 15 minutes before scheduled start
    const earlyJoinWindow = new Date(startTime.getTime() - 15 * 60000);
    
    // Can join up to 30 minutes after scheduled end (for late sessions)
    const lateJoinWindow = new Date(endTime.getTime() + 30 * 60000);

    if (now < earlyJoinWindow) {
      return {
        joinable: false,
        reason: 'Too early to join. Session opens 15 minutes before scheduled start.',
      };
    }

    if (now > lateJoinWindow) {
      return {
        joinable: false,
        reason: 'Session has ended.',
      };
    }

    if (session.status === 'completed') {
      return {
        joinable: false,
        reason: 'Session is already completed.',
      };
    }

    if (session.status === 'cancelled') {
      return {
        joinable: false,
        reason: 'Session has been cancelled.',
      };
    }

    return {
      joinable: true,
    };
  }
}
