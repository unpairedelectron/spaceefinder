/**
 * Database Type Definitions
 * Auto-generated from Supabase schema
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          display_name: string
          avatar_url: string | null
          bio: string | null
          date_of_birth: string | null
          gender: string | null
          preferred_pronouns: string | null
          phone_number: string | null
          phone_verified: boolean
          backup_email: string | null
          timezone: string
          country_code: string | null
          postal_code: string | null
          communication_preferences: Json
          search_preferences: Json
          privacy_settings: Json
          verification_status: 'pending' | 'verified' | 'rejected'
          trust_score: number
          last_active: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name: string
          avatar_url?: string | null
          bio?: string | null
          date_of_birth?: string | null
          gender?: string | null
          preferred_pronouns?: string | null
          phone_number?: string | null
          phone_verified?: boolean
          backup_email?: string | null
          timezone?: string
          country_code?: string | null
          postal_code?: string | null
          communication_preferences?: Json
          search_preferences?: Json
          privacy_settings?: Json
          verification_status?: 'pending' | 'verified' | 'rejected'
          trust_score?: number
          last_active?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          avatar_url?: string | null
          bio?: string | null
          date_of_birth?: string | null
          gender?: string | null
          preferred_pronouns?: string | null
          phone_number?: string | null
          phone_verified?: boolean
          backup_email?: string | null
          timezone?: string
          country_code?: string | null
          postal_code?: string | null
          communication_preferences?: Json
          search_preferences?: Json
          privacy_settings?: Json
          verification_status?: 'pending' | 'verified' | 'rejected'
          trust_score?: number
          last_active?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      mental_health_providers: {
        Row: {
          id: string
          name: string
          description: string | null
          type: 'individual_therapist' | 'group_practice' | 'community_center' | 'crisis_center' | 'support_group' | 'hospital' | 'online_service'
          address: Json
          phone_numbers: Json | null
          email: string | null
          website: string | null
          location: string | null // PostGIS geography
          licenses: Json | null
          credentials: Json | null
          specialties: string[] | null
          treatment_approaches: string[] | null
          populations_served: string[] | null
          services_offered: Json
          session_formats: Json
          languages_spoken: string[] | null
          accessibility_features: string[] | null
          insurance_accepted: string[] | null
          payment_methods: string[] | null
          sliding_scale: boolean
          price_per_session: Json | null
          verified: boolean
          verification_level: 'basic' | 'enhanced' | 'premium'
          verification_data: Json | null
          quality_indicators: Json
          availability_schedule: Json | null
          appointment_lead_time: number
          emergency_availability: boolean
          image_url: string | null
          images: string[] | null
          created_by: string | null
          created_at: string
          updated_at: string
          last_verified: string | null
          search_vector: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          type: 'individual_therapist' | 'group_practice' | 'community_center' | 'crisis_center' | 'support_group' | 'hospital' | 'online_service'
          address: Json
          phone_numbers?: Json | null
          email?: string | null
          website?: string | null
          location?: string | null
          licenses?: Json | null
          credentials?: Json | null
          specialties?: string[] | null
          treatment_approaches?: string[] | null
          populations_served?: string[] | null
          services_offered?: Json
          session_formats?: Json
          languages_spoken?: string[] | null
          accessibility_features?: string[] | null
          insurance_accepted?: string[] | null
          payment_methods?: string[] | null
          sliding_scale?: boolean
          price_per_session?: Json | null
          verified?: boolean
          verification_level?: 'basic' | 'enhanced' | 'premium'
          verification_data?: Json | null
          quality_indicators?: Json
          availability_schedule?: Json | null
          appointment_lead_time?: number
          emergency_availability?: boolean
          image_url?: string | null
          images?: string[] | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
          last_verified?: string | null
          search_vector?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          type?: 'individual_therapist' | 'group_practice' | 'community_center' | 'crisis_center' | 'support_group' | 'hospital' | 'online_service'
          address?: Json
          phone_numbers?: Json | null
          email?: string | null
          website?: string | null
          location?: string | null
          licenses?: Json | null
          credentials?: Json | null
          specialties?: string[] | null
          treatment_approaches?: string[] | null
          populations_served?: string[] | null
          services_offered?: Json
          session_formats?: Json
          languages_spoken?: string[] | null
          accessibility_features?: string[] | null
          insurance_accepted?: string[] | null
          payment_methods?: string[] | null
          sliding_scale?: boolean
          price_per_session?: Json | null
          verified?: boolean
          verification_level?: 'basic' | 'enhanced' | 'premium'
          verification_data?: Json | null
          quality_indicators?: Json
          availability_schedule?: Json | null
          appointment_lead_time?: number
          emergency_availability?: boolean
          image_url?: string | null
          images?: string[] | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
          last_verified?: string | null
          search_vector?: string | null
        }
      }
      provider_reviews: {
        Row: {
          id: string
          provider_id: string
          user_id: string
          overall_rating: number
          rating_breakdown: Json
          title: string | null
          comment: string | null
          anonymous: boolean
          session_type: string | null
          session_count: number
          duration_weeks: number | null
          conditions_treated: string[] | null
          status: 'pending' | 'approved' | 'rejected' | 'flagged'
          moderation_notes: string | null
          sentiment_score: number | null
          helpful_votes: number
          report_count: number
          created_at: string
          updated_at: string
          provider_response: string | null
          response_date: string | null
          responded_by: string | null
        }
        Insert: {
          id?: string
          provider_id: string
          user_id: string
          overall_rating: number
          rating_breakdown?: Json
          title?: string | null
          comment?: string | null
          anonymous?: boolean
          session_type?: string | null
          session_count?: number
          duration_weeks?: number | null
          conditions_treated?: string[] | null
          status?: 'pending' | 'approved' | 'rejected' | 'flagged'
          moderation_notes?: string | null
          sentiment_score?: number | null
          helpful_votes?: number
          report_count?: number
          created_at?: string
          updated_at?: string
          provider_response?: string | null
          response_date?: string | null
          responded_by?: string | null
        }
        Update: {
          id?: string
          provider_id?: string
          user_id?: string
          overall_rating?: number
          rating_breakdown?: Json
          title?: string | null
          comment?: string | null
          anonymous?: boolean
          session_type?: string | null
          session_count?: number
          duration_weeks?: number | null
          conditions_treated?: string[] | null
          status?: 'pending' | 'approved' | 'rejected' | 'flagged'
          moderation_notes?: string | null
          sentiment_score?: number | null
          helpful_votes?: number
          report_count?: number
          created_at?: string
          updated_at?: string
          provider_response?: string | null
          response_date?: string | null
          responded_by?: string | null
        }
      }
      appointments: {
        Row: {
          id: string
          provider_id: string
          user_id: string
          type: 'initial' | 'followup' | 'emergency' | 'group'
          format: 'in_person' | 'virtual' | 'phone'
          status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_start: string
          scheduled_end: string
          timezone: string
          actual_start: string | null
          actual_end: string | null
          concerns_discussed: string[] | null
          goals: string[] | null
          session_notes: string | null
          user_feedback: string | null
          location_details: Json | null
          reminder_sent: boolean
          preparation_materials_sent: boolean
          payment_status: 'pending' | 'paid' | 'refunded' | 'waived'
          session_fee: number | null
          insurance_used: boolean
          insurance_claim_id: string | null
          created_at: string
          updated_at: string
          cancelled_at: string | null
          cancellation_reason: string | null
        }
        Insert: {
          id?: string
          provider_id: string
          user_id: string
          type: 'initial' | 'followup' | 'emergency' | 'group'
          format: 'in_person' | 'virtual' | 'phone'
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_start: string
          scheduled_end: string
          timezone: string
          actual_start?: string | null
          actual_end?: string | null
          concerns_discussed?: string[] | null
          goals?: string[] | null
          session_notes?: string | null
          user_feedback?: string | null
          location_details?: Json | null
          reminder_sent?: boolean
          preparation_materials_sent?: boolean
          payment_status?: 'pending' | 'paid' | 'refunded' | 'waived'
          session_fee?: number | null
          insurance_used?: boolean
          insurance_claim_id?: string | null
          created_at?: string
          updated_at?: string
          cancelled_at?: string | null
          cancellation_reason?: string | null
        }
        Update: {
          id?: string
          provider_id?: string
          user_id?: string
          type?: 'initial' | 'followup' | 'emergency' | 'group'
          format?: 'in_person' | 'virtual' | 'phone'
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_start?: string
          scheduled_end?: string
          timezone?: string
          actual_start?: string | null
          actual_end?: string | null
          concerns_discussed?: string[] | null
          goals?: string[] | null
          session_notes?: string | null
          user_feedback?: string | null
          location_details?: Json | null
          reminder_sent?: boolean
          preparation_materials_sent?: boolean
          payment_status?: 'pending' | 'paid' | 'refunded' | 'waived'
          session_fee?: number | null
          insurance_used?: boolean
          insurance_claim_id?: string | null
          created_at?: string
          updated_at?: string
          cancelled_at?: string | null
          cancellation_reason?: string | null
        }
      }
      user_favorites: {
        Row: {
          id: string
          user_id: string
          provider_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          provider_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          provider_id?: string
          created_at?: string
        }
      }
      crisis_resources: {
        Row: {
          id: string
          name: string
          type: 'hotline' | 'crisis_center' | 'emergency_service' | 'online_chat'
          description: string | null
          phone_number: string | null
          website: string | null
          availability: string | null
          languages: string[] | null
          location: string | null
          coverage_area: string | null
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'hotline' | 'crisis_center' | 'emergency_service' | 'online_chat'
          description?: string | null
          phone_number?: string | null
          website?: string | null
          availability?: string | null
          languages?: string[] | null
          location?: string | null
          coverage_area?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'hotline' | 'crisis_center' | 'emergency_service' | 'online_chat'
          description?: string | null
          phone_number?: string | null
          website?: string | null
          availability?: string | null
          languages?: string[] | null
          location?: string | null
          coverage_area?: string | null
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      search_analytics: {
        Row: {
          id: string
          user_id: string | null
          query: string | null
          filters: Json | null
          results_count: number | null
          clicked_provider_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          query?: string | null
          filters?: Json | null
          results_count?: number | null
          clicked_provider_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          query?: string | null
          filters?: Json | null
          results_count?: number | null
          clicked_provider_id?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      provider_summary: {
        Row: {
          id: string
          name: string
          type: string
          verified: boolean
          average_rating: number
          review_count: number
          approved_review_count: number
          total_appointments: number
          completed_appointments: number
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
