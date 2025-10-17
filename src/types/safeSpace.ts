// Core Safe Space Types and Interfaces

export interface SafeSpace {
  id: string;
  name: string;
  description: string;
  category: SpaceCategory;
  
  // Location
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  
  // Contact & Hours
  phone?: string;
  website?: string;
  hours: {
    [key: string]: { // 'monday', 'tuesday', etc.
      open: string;
      close: string;
      closed?: boolean;
    };
  };
  priceRange?: '$' | '$$' | '$$$' | '$$$$';
  
  // Photos
  photos: SpacePhoto[];
  
  // Ratings
  ratings: {
    overall: number; // 0-5
    totalReviews: number;
    breakdown: {
      accessibility: number;
      staffBehavior: number;
      cleanliness: number;
      safetyFeeling: number;
      inclusivity: number;
      sensoryComfort: number;
    };
  };
  
  // Features
  features: {
    accessibility: AccessibilityFeature[];
    inclusion: InclusionFeature[];
    neurodiversity: NeurodiversityFeature[];
    safety: SafetyFeature[];
  };
  
  // Feature Confirmations (community verified)
  featureConfirmations: {
    [featureId: string]: {
      confirmed: number;
      denied: number;
      lastUpdated: Date;
    };
  };
  
  // Verification
  verification: {
    communityVerified: boolean;
    ownerClaimed: boolean;
    certifications: string[];
    verifiedDate?: Date;
  };
  
  // Metadata
  distance?: number; // Distance from user in miles
  createdAt: Date;
  updatedAt: Date;
  submittedBy: string; // user ID
}

export type SpaceCategory = 
  | 'restaurant_cafe'
  | 'park_outdoor'
  | 'library_education'
  | 'shopping_retail'
  | 'entertainment'
  | 'community_center'
  | 'religious_space'
  | 'transportation_hub'
  | 'healthcare_facility'
  | 'other';

export interface SpacePhoto {
  id: string;
  url: string;
  thumbnailUrl: string;
  uploadedBy: string;
  uploadedAt: Date;
  caption?: string;
  verified: boolean;
  verificationCount: number;
}

// Accessibility Features
export type AccessibilityFeature = 
  | 'wheelchair_ramp'
  | 'automatic_doors'
  | 'accessible_restrooms'
  | 'elevator_access'
  | 'braille_signage'
  | 'audio_assistance'
  | 'wide_aisles'
  | 'tactile_paths';

// Inclusion Features
export type InclusionFeature =
  | 'lgbtq_friendly'
  | 'gender_neutral_facilities'
  | 'cultural_diverse_staff'
  | 'multilingual_support'
  | 'religious_accommodations'
  | 'racial_inclusion';

// Neurodiversity Features
export type NeurodiversityFeature =
  | 'quiet_environment'
  | 'sensory_friendly'
  | 'low_stimulation_areas'
  | 'clear_navigation'
  | 'break_spaces'
  | 'processing_time_support';

// Safety Features
export type SafetyFeature =
  | 'well_lit'
  | 'security_presence'
  | 'emergency_preparedness'
  | 'staff_training'
  | 'clean_facilities'
  | 'crowd_management';

// Review System
export interface SpaceReview {
  id: string;
  spaceId: string;
  userId: string;
  userName: string; // or "Anonymous User"
  isAnonymous: boolean;
  
  // Ratings
  overallRating: number; // 1-5
  categoryRatings: {
    accessibility: number;
    staffBehavior: number;
    cleanliness: number;
    safetyFeeling: number;
    inclusivity: number;
    sensoryComfort: number;
  };
  
  // Review Content
  title: string;
  content: string;
  photos: SpacePhoto[];
  
  // Visit Details
  visitDate: Date;
  visitWith: 'solo' | 'family' | 'friends' | 'date' | 'business';
  visitPurpose: 'meal' | 'work' | 'social' | 'quiet_time' | 'other';
  
  // Feature Confirmations
  confirmedFeatures: {
    accessibility: AccessibilityFeature[];
    inclusion: InclusionFeature[];
    neurodiversity: NeurodiversityFeature[];
    safety: SafetyFeature[];
  };
  
  // Engagement
  helpfulCount: number;
  reportCount: number;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

// Filter State
export interface SpaceFilterState {
  // Location
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  radius: 1 | 5 | 10 | 25; // miles
  
  // Categories
  categories: SpaceCategory[];
  
  // Features
  accessibility: AccessibilityFeature[];
  inclusion: InclusionFeature[];
  neurodiversity: NeurodiversityFeature[];
  safety: SafetyFeature[];
  
  // Ratings & Verification
  minRating: number; // 0-5
  verifiedOnly: boolean;
  ownerClaimedOnly: boolean;
  
  // Price Range
  priceRange: ('$' | '$$' | '$$$' | '$$$$')[];
}

// User Contribution Profile
export interface UserContributions {
  userId: string;
  stats: {
    reviewsWritten: number;
    helpfulVotes: number;
    featuresConfirmed: number;
    contributorLevel: number;
    spacesAdded: number;
    photosUploaded: number;
  };
  reviews: SpaceReview[];
  savedSpaces: string[]; // space IDs
  checklists: UserChecklist[];
  achievements: Achievement[];
}

export interface UserChecklist {
  id: string;
  name: string;
  description?: string;
  spaceIds: string[];
  createdAt: Date;
  usedCount: number;
  savedByOthers: number;
  isPublic: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedDate: Date;
  category: 'reviews' | 'photos' | 'confirmations' | 'helpful' | 'accuracy';
}

// Search & Sort
export type SortOption = 'relevance' | 'rating' | 'distance' | 'newest';

export interface SearchResults {
  spaces: SafeSpace[];
  total: number;
  page: number;
  pageSize: number;
  filters: SpaceFilterState;
  sortBy: SortOption;
}
