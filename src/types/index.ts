import { Database } from './database.types';

// Supabase types
type Provider = Database['public']['Tables']['mental_health_providers']['Row'];
type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
type Review = Database['public']['Tables']['provider_reviews']['Row'];

export type SpaceWithDetails = Provider & {
  user_profiles?: UserProfile;
  provider_reviews?: Review[];
};

export type ReviewWithUser = Review & {
  user_profiles?: UserProfile;
};

export interface SpaceFilters {
  category?: string;
  accessibility?: string[];
  city?: string;
  state?: string;
  rating?: number;
  search?: string;
}

export interface MapLocation {
  lat: number;
  lng: number;
}

export interface SpaceFormData {
  name: string;
  description: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  phone_numbers?: {
    primary: string;
    emergency?: string;
  };
  website?: string;
  type: string;
  specialties?: string[];
  treatment_approaches?: string[];
  languages_spoken?: string[];
  accessibility_features?: string[];
  images?: string[];
}

export interface ReviewFormData {
  rating: number;
  title?: string;
  comment: string;
  spaceId: string;
}
