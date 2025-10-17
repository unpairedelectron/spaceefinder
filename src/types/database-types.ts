// Database types generated from Supabase schema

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
          location: string | null
          contributor_level: number
          total_points: number
          member_since: string
          last_active: string
          email_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name: string
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          contributor_level?: number
          total_points?: number
          member_since?: string
          last_active?: string
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          contributor_level?: number
          total_points?: number
          member_since?: string
          last_active?: string
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      spaces: {
        Row: {
          id: string
          name: string
          description: string
          category: string
          street: string
          city: string
          state: string
          zip_code: string
          location: string
          phone: string | null
          website: string | null
          email: string | null
          hours: Json
          price_range: string | null
          accessibility_features: Json
          inclusion_features: Json
          neurodiversity_features: Json
          safety_features: Json
          community_verified: boolean
          verified_date: string | null
          owner_claimed: boolean
          claimed_by: string | null
          certifications: Json
          submitted_by: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          category: string
          street: string
          city: string
          state: string
          zip_code: string
          location: string
          phone?: string | null
          website?: string | null
          email?: string | null
          hours: Json
          price_range?: string | null
          accessibility_features?: Json
          inclusion_features?: Json
          neurodiversity_features?: Json
          safety_features?: Json
          community_verified?: boolean
          verified_date?: string | null
          owner_claimed?: boolean
          claimed_by?: string | null
          certifications?: Json
          submitted_by: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          category?: string
          street?: string
          city?: string
          state?: string
          zip_code?: string
          location?: string
          phone?: string | null
          website?: string | null
          email?: string | null
          hours?: Json
          price_range?: string | null
          accessibility_features?: Json
          inclusion_features?: Json
          neurodiversity_features?: Json
          safety_features?: Json
          community_verified?: boolean
          verified_date?: string | null
          owner_claimed?: boolean
          claimed_by?: string | null
          certifications?: Json
          submitted_by?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          space_id: string
          user_id: string
          overall_rating: number
          accessibility_rating: number
          staff_behavior_rating: number
          cleanliness_rating: number
          safety_feeling_rating: number
          inclusivity_rating: number
          sensory_comfort_rating: number
          title: string
          content: string
          visit_date: string
          visit_with: string
          visit_purpose: string
          confirmed_accessibility_features: Json
          confirmed_inclusion_features: Json
          confirmed_neurodiversity_features: Json
          confirmed_safety_features: Json
          is_anonymous: boolean
          helpful_count: number
          report_count: number
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          space_id: string
          user_id: string
          overall_rating: number
          accessibility_rating: number
          staff_behavior_rating: number
          cleanliness_rating: number
          safety_feeling_rating: number
          inclusivity_rating: number
          sensory_comfort_rating: number
          title: string
          content: string
          visit_date: string
          visit_with: string
          visit_purpose: string
          confirmed_accessibility_features?: Json
          confirmed_inclusion_features?: Json
          confirmed_neurodiversity_features?: Json
          confirmed_safety_features?: Json
          is_anonymous?: boolean
          helpful_count?: number
          report_count?: number
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          user_id?: string
          overall_rating?: number
          accessibility_rating?: number
          staff_behavior_rating?: number
          cleanliness_rating?: number
          safety_feeling_rating?: number
          inclusivity_rating?: number
          sensory_comfort_rating?: number
          title?: string
          content?: string
          visit_date?: string
          visit_with?: string
          visit_purpose?: string
          confirmed_accessibility_features?: Json
          confirmed_inclusion_features?: Json
          confirmed_neurodiversity_features?: Json
          confirmed_safety_features?: Json
          is_anonymous?: boolean
          helpful_count?: number
          report_count?: number
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      space_photos: {
        Row: {
          id: string
          space_id: string
          url: string
          thumbnail_url: string
          caption: string | null
          uploaded_by: string
          verified: boolean
          verification_count: number
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          space_id: string
          url: string
          thumbnail_url: string
          caption?: string | null
          uploaded_by: string
          verified?: boolean
          verification_count?: number
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          url?: string
          thumbnail_url?: string
          caption?: string | null
          uploaded_by?: string
          verified?: boolean
          verification_count?: number
          display_order?: number
          created_at?: string
        }
      }
      review_photos: {
        Row: {
          id: string
          review_id: string
          url: string
          thumbnail_url: string
          caption: string | null
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          url: string
          thumbnail_url: string
          caption?: string | null
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          review_id?: string
          url?: string
          thumbnail_url?: string
          caption?: string | null
          display_order?: number
          created_at?: string
        }
      }
      saved_spaces: {
        Row: {
          id: string
          user_id: string
          space_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          space_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          space_id?: string
          created_at?: string
        }
      }
      checklists: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      checklist_spaces: {
        Row: {
          id: string
          checklist_id: string
          space_id: string
          added_at: string
        }
        Insert: {
          id?: string
          checklist_id: string
          space_id: string
          added_at?: string
        }
        Update: {
          id?: string
          checklist_id?: string
          space_id?: string
          added_at?: string
        }
      }
      feature_confirmations: {
        Row: {
          id: string
          space_id: string
          user_id: string
          feature_category: string
          feature_name: string
          confirmed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          space_id: string
          user_id: string
          feature_category: string
          feature_name: string
          confirmed: boolean
          created_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          user_id?: string
          feature_category?: string
          feature_name?: string
          confirmed?: boolean
          created_at?: string
        }
      }
      review_helpful_votes: {
        Row: {
          id: string
          review_id: string
          user_id: string
          is_helpful: boolean
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          user_id: string
          is_helpful: boolean
          created_at?: string
        }
        Update: {
          id?: string
          review_id?: string
          user_id?: string
          is_helpful?: boolean
          created_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string
          icon: string
          rarity: string
          category: string
          requirement_count: number
          created_at: string
        }
        Insert: {
          id: string
          name: string
          description: string
          icon: string
          rarity: string
          category: string
          requirement_count: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          icon?: string
          rarity?: string
          category?: string
          requirement_count?: number
          created_at?: string
        }
      }
      user_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_id: string
          earned_date: string
        }
        Insert: {
          id?: string
          user_id: string
          achievement_id: string
          earned_date?: string
        }
        Update: {
          id?: string
          user_id?: string
          achievement_id?: string
          earned_date?: string
        }
      }
      activity_log: {
        Row: {
          id: string
          user_id: string
          activity_type: string
          points_earned: number
          reference_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          activity_type: string
          points_earned?: number
          reference_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          activity_type?: string
          points_earned?: number
          reference_id?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_space_ratings: {
        Args: {
          space_uuid: string
        }
        Returns: {
          overall_avg: number
          accessibility_avg: number
          staff_behavior_avg: number
          cleanliness_avg: number
          safety_feeling_avg: number
          inclusivity_avg: number
          sensory_comfort_avg: number
          total_reviews: number
        }[]
      }
      calculate_user_stats: {
        Args: {
          user_uuid: string
        }
        Returns: {
          reviews_written: number
          helpful_votes: number
          features_confirmed: number
          photos_uploaded: number
          spaces_visited: number
          checklists_created: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
