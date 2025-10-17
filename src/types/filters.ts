/**
 * Comprehensive Filter Types for Spaces
 * Location-based, accessibility-first filtering system
 */

// ==================== Geographic Filters ====================

export interface LocationFilter {
  // User's current location
  userLocation?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  
  // Distance-based filters
  distanceRadius?: 1 | 5 | 10 | 25 | 50; // in kilometers
  
  // City-based filters
  city?: 'pune' | 'mumbai' | 'delhi' | 'bangalore' | 'chennai';
  
  // Specific area/locality
  area?: string; // e.g., "Koregaon Park", "Bandra", "Indiranagar"
  
  // Travel time filters (in minutes)
  maxTravelTime?: 10 | 15 | 20 | 30 | 60;
  travelMode?: 'walking' | 'driving' | 'transit';
  
  // Location type
  locationType?: 'near_me' | 'city' | 'specific_area' | 'any';
}

// ==================== Accessibility Filters ====================

export interface PhysicalAccessibilityFilter {
  wheelchairAccessibleEntrance?: boolean;
  wheelchairAccessibleRestroom?: boolean;
  elevatorAccess?: boolean;
  automaticDoors?: boolean;
  wideAisles?: boolean;
  accessibleParking?: boolean;
  rampAvailability?: boolean;
}

export interface SensoryAccessibilityFilter {
  quietEnvironment?: boolean;
  goodLighting?: boolean;
  visualAssistance?: boolean; // Braille, high contrast
  audioAssistance?: boolean; // Hearing loops
  sensoryFriendlyHours?: boolean;
  reducedStimulation?: boolean;
}

export interface MobilitySupportFilter {
  seatingAvailable?: boolean;
  restAreas?: boolean;
  handrails?: boolean;
  nonSlipFlooring?: boolean;
  spaciousLayout?: boolean;
}

export type AccessibilityFilter = PhysicalAccessibilityFilter & 
  SensoryAccessibilityFilter & 
  MobilitySupportFilter;

// ==================== Inclusivity & Safety Filters ====================

export interface InclusivityFilter {
  lgbtqFriendly?: boolean;
  genderNeutralRestrooms?: boolean;
  familyFriendly?: boolean;
  culturallySensitiveStaff?: boolean;
  multilingualSupport?: boolean; // Hindi, Marathi, English
}

export interface SafetyFilter {
  wellLit?: boolean;
  securityPresence?: boolean;
  emergencyExitsMarked?: boolean;
  staffInclusivityTraining?: boolean;
  clearSafetyProtocols?: boolean;
  crowdManagement?: boolean;
}

export interface NeurodiversityFilter {
  clearSignage?: boolean;
  predictableEnvironment?: boolean;
  noiseLevelControl?: boolean;
  visualSchedules?: boolean;
  staffPatienceTraining?: boolean;
}

export type InclusivityAndSafetyFilter = InclusivityFilter & 
  SafetyFilter & 
  NeurodiversityFilter;

// ==================== Amenity & Service Filters ====================

export interface BasicAmenitiesFilter {
  cleanRestrooms?: boolean;
  drinkingWater?: boolean;
  seatingAreas?: boolean;
  airConditioning?: boolean;
  wifiAvailable?: boolean;
  powerOutlets?: boolean;
}

export interface ServiceFeaturesFilter {
  staffAssistance?: boolean;
  onlineBooking?: boolean;
  contactlessPayments?: boolean;
  homeDelivery?: boolean;
  reservationSystem?: boolean;
}

export type AmenitiesFilter = BasicAmenitiesFilter & ServiceFeaturesFilter;

// ==================== Rating & Verification Filters ====================

export interface RatingFilter {
  minRating?: number; // 0-5, default 0
  minReviewCount?: number; // Minimum number of reviews
  communityVerified?: boolean;
  ownerVerified?: boolean;
  recentlyUpdated?: boolean; // Updated in last 30 days
}

export interface SpecialStatusFilter {
  featured?: boolean;
  newlyAdded?: boolean; // Added in last 14 days
  trending?: boolean; // Popular this week
  localFavorite?: boolean;
}

export type QualityFilter = RatingFilter & SpecialStatusFilter;

// ==================== Category & Type Filters ====================

export type SpaceCategory = 
  | 'all'
  | 'cafe'
  | 'restaurant'
  | 'park'
  | 'library'
  | 'wellness'
  | 'gym'
  | 'coworking'
  | 'community_center'
  | 'healthcare'
  | 'shopping';

export interface CategoryFilter {
  category?: SpaceCategory;
  subcategory?: string; // e.g., "Coffee Shop", "Fine Dining", "Yoga Studio"
}

// ==================== Time & Availability Filters ====================

export interface AvailabilityFilter {
  openNow?: boolean;
  openOn?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  opensAfter?: string; // HH:MM format
  opensBefore?: string; // HH:MM format
  open24Hours?: boolean;
}

// ==================== Price Range Filter ====================

export interface PriceFilter {
  priceRange?: ('₹' | '₹₹' | '₹₹₹' | '₹₹₹₹')[];
  // ₹ = Budget (<₹200)
  // ₹₹ = Moderate (₹200-₹500)
  // ₹₹₹ = Upscale (₹500-₹1000)
  // ₹₹₹₹ = Premium (>₹1000)
}

// ==================== Combined Filter Interface ====================

export interface SpaceFilters {
  // Core filters
  location: LocationFilter;
  category: CategoryFilter;
  
  // Feature filters
  accessibility: Partial<AccessibilityFilter>;
  inclusivity: Partial<InclusivityAndSafetyFilter>;
  amenities: Partial<AmenitiesFilter>;
  
  // Quality & verification
  quality: Partial<QualityFilter>;
  
  // Additional filters
  availability: Partial<AvailabilityFilter>;
  price: Partial<PriceFilter>;
  
  // Search query
  searchQuery?: string;
}

// ==================== Filter State Management ====================

export interface FilterState {
  filters: SpaceFilters;
  activeFilterCount: number;
  isLocationAvailable: boolean;
  isLoadingLocation: boolean;
  locationError?: string;
}

// ==================== Relevance Scoring ====================

export interface RelevanceScore {
  totalScore: number; // 0-100
  distanceScore: number; // 0-100, 40% weight
  ratingScore: number; // 0-100, 30% weight
  featureMatchScore: number; // 0-100, 20% weight
  popularityScore: number; // 0-100, 10% weight
  breakdown: {
    distance: number; // in km
    rating: number; // 0-5
    matchedFeatures: string[];
    reviewCount: number;
  };
}

// ==================== Search Result with Relevance ====================

export interface FilteredSpaceResult {
  id: string;
  name: string;
  address: string;
  location: {
    latitude: number;
    longitude: number;
  };
  distance?: number; // in km, if location available
  travelTime?: {
    walking?: number; // in minutes
    driving?: number;
    transit?: number;
  };
  category: SpaceCategory;
  rating: number;
  reviewCount: number;
  priceRange: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
  photos: string[];
  
  // Feature flags
  features: {
    accessibility: AccessibilityFilter;
    inclusivity: InclusivityAndSafetyFilter;
    amenities: AmenitiesFilter;
  };
  
  // Quality indicators
  verified: {
    community: boolean;
    owner: boolean;
  };
  status: {
    featured: boolean;
    trending: boolean;
    newlyAdded: boolean;
    recentlyUpdated: boolean;
  };
  
  // Availability
  openNow?: boolean;
  hours?: {
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
  };
  
  // Relevance scoring
  relevance?: RelevanceScore;
}

// ==================== Filter Validation ====================

export interface FilterValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

// ==================== Filter Presets ====================

export interface FilterPreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  filters: Partial<SpaceFilters>;
  popularityScore: number;
}

export const DEFAULT_FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'quiet-study',
    name: 'Quiet Study Space',
    description: 'Peaceful places with WiFi and power outlets',
    icon: '📚',
    filters: {
      accessibility: {
        quietEnvironment: true,
      },
      amenities: {
        wifiAvailable: true,
        powerOutlets: true,
        seatingAreas: true,
      },
      category: {
        category: 'cafe',
      },
    },
    popularityScore: 95,
  },
  {
    id: 'wheelchair-accessible',
    name: 'Wheelchair Accessible',
    description: 'Fully accessible spaces with ramps and facilities',
    icon: '♿',
    filters: {
      accessibility: {
        wheelchairAccessibleEntrance: true,
        wheelchairAccessibleRestroom: true,
        rampAvailability: true,
      },
    },
    popularityScore: 90,
  },
  {
    id: 'lgbtq-friendly',
    name: 'LGBTQ+ Friendly',
    description: 'Inclusive spaces with gender-neutral facilities',
    icon: '🏳️‍🌈',
    filters: {
      inclusivity: {
        lgbtqFriendly: true,
        genderNeutralRestrooms: true,
        staffInclusivityTraining: true,
      },
    },
    popularityScore: 88,
  },
  {
    id: 'family-friendly',
    name: 'Family Friendly',
    description: 'Safe spaces for families with children',
    icon: '👨‍👩‍👧‍👦',
    filters: {
      inclusivity: {
        familyFriendly: true,
      },
      amenities: {
        cleanRestrooms: true,
        drinkingWater: true,
        seatingAreas: true,
      },
    },
    popularityScore: 92,
  },
  {
    id: 'sensory-friendly',
    name: 'Sensory Friendly',
    description: 'Low stimulation environment',
    icon: '🔇',
    filters: {
      accessibility: {
        quietEnvironment: true,
        reducedStimulation: true,
        goodLighting: true,
      },
      inclusivity: {
        predictableEnvironment: true,
        clearSignage: true,
      },
    },
    popularityScore: 85,
  },
];

// ==================== URL Parameter Mapping ====================

export const FILTER_URL_PARAMS = {
  // Location
  lat: 'lat',
  lng: 'lng',
  distance: 'distance',
  city: 'city',
  area: 'area',
  
  // Category
  category: 'category',
  
  // Accessibility (shortened for URL)
  wheelchair: 'wheelchair',
  quiet: 'quiet',
  lighting: 'lighting',
  seating: 'seating',
  
  // Inclusivity
  lgbtq: 'lgbtq',
  family: 'family',
  
  // Amenities
  wifi: 'wifi',
  power: 'power',
  ac: 'ac',
  
  // Quality
  rating: 'rating',
  reviews: 'reviews',
  verified: 'verified',
  
  // Price
  price: 'price',
  
  // Search
  q: 'q',
} as const;
