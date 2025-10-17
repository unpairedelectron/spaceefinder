// Safe Spaces Design System Constants

// Color Palette
export const COLORS = {
  // Primary Colors
  primary: {
    green: '#10B981',
    blue: '#3B82F6',
    purple: '#8B5CF6',
  },
  
  // Secondary Colors
  secondary: {
    safetyGreen: '#059669',
    cautionOrange: '#F59E0B',
    supportRed: '#DC2626',
    neutralGray: '#6B7280',
  },
  
  // Background Colors
  background: {
    white: '#FFFFFF',
    surfaceLight: '#F9FAFB',
    surfaceDark: '#F3F4F6',
  },
  
  // Text Colors
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    disabled: '#9CA3AF',
  },
  
  // Semantic Colors
  semantic: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },
} as const;

// Space Categories
export const SPACE_CATEGORIES = {
  restaurant_cafe: {
    id: 'restaurant_cafe',
    label: 'Restaurants & Cafes',
    icon: 'UtensilsCrossed',
    color: COLORS.primary.green,
  },
  park_outdoor: {
    id: 'park_outdoor',
    label: 'Parks & Outdoor',
    icon: 'Trees',
    color: COLORS.secondary.safetyGreen,
  },
  library_education: {
    id: 'library_education',
    label: 'Libraries & Education',
    icon: 'BookOpen',
    color: COLORS.primary.blue,
  },
  shopping_retail: {
    id: 'shopping_retail',
    label: 'Shopping & Retail',
    icon: 'ShoppingBag',
    color: COLORS.primary.purple,
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment',
    icon: 'Film',
    color: '#EC4899',
  },
  community_center: {
    id: 'community_center',
    label: 'Community Centers',
    icon: 'Users',
    color: '#06B6D4',
  },
  religious_space: {
    id: 'religious_space',
    label: 'Religious Spaces',
    icon: 'Church',
    color: '#8B5CF6',
  },
  transportation_hub: {
    id: 'transportation_hub',
    label: 'Transportation Hubs',
    icon: 'Bus',
    color: '#F59E0B',
  },
  healthcare_facility: {
    id: 'healthcare_facility',
    label: 'Healthcare Facilities',
    icon: 'Hospital',
    color: '#DC2626',
  },
  other: {
    id: 'other',
    label: 'Other Public Spaces',
    icon: 'MapPin',
    color: COLORS.secondary.neutralGray,
  },
} as const;

// Accessibility Features
export const ACCESSIBILITY_FEATURES = {
  wheelchair_ramp: {
    id: 'wheelchair_ramp',
    label: 'Wheelchair Ramp',
    icon: 'Accessibility',
    description: 'Ramps at entrance and throughout space',
  },
  automatic_doors: {
    id: 'automatic_doors',
    label: 'Automatic Doors',
    icon: 'DoorOpen',
    description: 'Automatic or easy-to-open doors',
  },
  accessible_restrooms: {
    id: 'accessible_restrooms',
    label: 'Accessible Restrooms',
    icon: 'Bath',
    description: 'ADA-compliant restroom facilities',
  },
  elevator_access: {
    id: 'elevator_access',
    label: 'Elevator Access',
    icon: 'ArrowUpDown',
    description: 'Elevator to all floors',
  },
  braille_signage: {
    id: 'braille_signage',
    label: 'Braille Signage',
    icon: 'FileText',
    description: 'Braille signs and tactile indicators',
  },
  audio_assistance: {
    id: 'audio_assistance',
    label: 'Audio Assistance',
    icon: 'Volume2',
    description: 'Audio descriptions or assistance available',
  },
  wide_aisles: {
    id: 'wide_aisles',
    label: 'Wide Aisles',
    icon: 'MoveHorizontal',
    description: 'Wide pathways for wheelchair navigation',
  },
  tactile_paths: {
    id: 'tactile_paths',
    label: 'Tactile Paths',
    icon: 'Footprints',
    description: 'Tactile paving for visual impairments',
  },
} as const;

// Inclusion Features
export const INCLUSION_FEATURES = {
  lgbtq_friendly: {
    id: 'lgbtq_friendly',
    label: 'LGBTQ+ Friendly',
    icon: 'Heart',
    description: 'Welcoming to LGBTQ+ community',
  },
  gender_neutral_facilities: {
    id: 'gender_neutral_facilities',
    label: 'Gender-Neutral Facilities',
    icon: 'Bath',
    description: 'Gender-neutral restrooms available',
  },
  cultural_diverse_staff: {
    id: 'cultural_diverse_staff',
    label: 'Culturally Diverse Staff',
    icon: 'Globe',
    description: 'Diverse and culturally competent staff',
  },
  multilingual_support: {
    id: 'multilingual_support',
    label: 'Multilingual Support',
    icon: 'Languages',
    description: 'Multiple languages spoken by staff',
  },
  religious_accommodations: {
    id: 'religious_accommodations',
    label: 'Religious Accommodations',
    icon: 'Church',
    description: 'Respects diverse religious practices',
  },
  racial_inclusion: {
    id: 'racial_inclusion',
    label: 'Racial Inclusion',
    icon: 'Users',
    description: 'Actively promotes racial equity',
  },
} as const;

// Neurodiversity Features
export const NEURODIVERSITY_FEATURES = {
  quiet_environment: {
    id: 'quiet_environment',
    label: 'Quiet Environment',
    icon: 'Volume1',
    description: 'Low noise levels, quiet spaces available',
  },
  sensory_friendly: {
    id: 'sensory_friendly',
    label: 'Sensory-Friendly',
    icon: 'Sparkles',
    description: 'Accommodates sensory sensitivities',
  },
  low_stimulation_areas: {
    id: 'low_stimulation_areas',
    label: 'Low-Stimulation Areas',
    icon: 'Moon',
    description: 'Calm areas with reduced stimulation',
  },
  clear_navigation: {
    id: 'clear_navigation',
    label: 'Clear Navigation',
    icon: 'Navigation',
    description: 'Easy-to-follow signage and layout',
  },
  break_spaces: {
    id: 'break_spaces',
    label: 'Break Spaces',
    icon: 'Coffee',
    description: 'Designated areas for breaks/decompression',
  },
  processing_time_support: {
    id: 'processing_time_support',
    label: 'Processing Time Support',
    icon: 'Clock',
    description: 'Staff allows extra time for processing',
  },
} as const;

// Safety Features
export const SAFETY_FEATURES = {
  well_lit: {
    id: 'well_lit',
    label: 'Well-Lit Areas',
    icon: 'Lightbulb',
    description: 'Adequate lighting throughout',
  },
  security_presence: {
    id: 'security_presence',
    label: 'Security Presence',
    icon: 'Shield',
    description: 'Security staff or monitoring',
  },
  emergency_preparedness: {
    id: 'emergency_preparedness',
    label: 'Emergency Preparedness',
    icon: 'AlertTriangle',
    description: 'Clear emergency procedures and exits',
  },
  staff_training: {
    id: 'staff_training',
    label: 'Staff Training',
    icon: 'GraduationCap',
    description: 'Staff trained in safety and inclusion',
  },
  clean_facilities: {
    id: 'clean_facilities',
    label: 'Clean Facilities',
    icon: 'Sparkles',
    description: 'Well-maintained and clean environment',
  },
  crowd_management: {
    id: 'crowd_management',
    label: 'Crowd Management',
    icon: 'Users',
    description: 'Manages capacity to avoid overcrowding',
  },
} as const;

// Rating Categories
export const RATING_CATEGORIES = {
  accessibility: {
    id: 'accessibility',
    label: 'Accessibility',
    icon: 'Accessibility',
    question: 'How easy was it to navigate the space?',
    color: COLORS.primary.blue,
  },
  staffBehavior: {
    id: 'staffBehavior',
    label: 'Staff Behavior',
    icon: 'Users',
    question: 'Were staff welcoming and helpful?',
    color: COLORS.primary.green,
  },
  cleanliness: {
    id: 'cleanliness',
    label: 'Cleanliness',
    icon: 'Sparkles',
    question: 'How clean were the facilities?',
    color: COLORS.secondary.safetyGreen,
  },
  safetyFeeling: {
    id: 'safetyFeeling',
    label: 'Safety Feeling',
    icon: 'Shield',
    question: 'Did you feel safe and comfortable?',
    color: COLORS.primary.purple,
  },
  inclusivity: {
    id: 'inclusivity',
    label: 'Inclusivity',
    icon: 'Heart',
    question: 'Was it welcoming to all people?',
    color: '#EC4899',
  },
  sensoryComfort: {
    id: 'sensoryComfort',
    label: 'Sensory Comfort',
    icon: 'Brain',
    question: 'How comfortable were noise levels, lighting, and crowds?',
    color: '#06B6D4',
  },
} as const;

// Achievements
export const ACHIEVEMENTS = {
  accessibility_advocate: {
    id: 'accessibility_advocate',
    name: 'Accessibility Advocate',
    description: 'Written 50+ accessibility-focused reviews',
    icon: 'Accessibility',
    requirement: 50,
    category: 'reviews',
  },
  detailed_reviewer: {
    id: 'detailed_reviewer',
    name: 'Detailed Reviewer',
    description: 'Written 20+ detailed reviews with photos',
    icon: 'Camera',
    requirement: 20,
    category: 'reviews',
  },
  feature_confirmer: {
    id: 'feature_confirmer',
    name: 'Feature Confirmer',
    description: 'Confirmed 100+ features across spaces',
    icon: 'CheckCircle',
    requirement: 100,
    category: 'confirmations',
  },
  community_helper: {
    id: 'community_helper',
    name: 'Community Helper',
    description: 'Received 50+ helpful votes',
    icon: 'Heart',
    requirement: 50,
    category: 'helpful',
  },
  space_explorer: {
    id: 'space_explorer',
    name: 'Space Explorer',
    description: 'Reviewed 30+ different spaces',
    icon: 'MapPin',
    requirement: 30,
    category: 'reviews',
  },
  photo_contributor: {
    id: 'photo_contributor',
    name: 'Photo Contributor',
    description: 'Uploaded 50+ verified photos',
    icon: 'Image',
    requirement: 50,
    category: 'photos',
  },
} as const;

// Sort Options
export const SORT_OPTIONS = {
  relevance: { id: 'relevance', label: 'Relevance', icon: 'Target' },
  rating: { id: 'rating', label: 'Highest Rated', icon: 'Star' },
  distance: { id: 'distance', label: 'Distance', icon: 'Navigation' },
  newest: { id: 'newest', label: 'Newest', icon: 'Clock' },
} as const;

// Default Filter State
export const DEFAULT_FILTERS: import('@/types/safeSpace').SpaceFilterState = {
  radius: 5,
  categories: [],
  accessibility: [],
  inclusion: [],
  neurodiversity: [],
  safety: [],
  minRating: 0,
  verifiedOnly: false,
  ownerClaimedOnly: false,
  priceRange: [],
};

// Map Marker Colors by Rating
export const getMarkerColor = (rating: number): string => {
  if (rating >= 4.0) return COLORS.semantic.success; // Green
  if (rating >= 3.0) return COLORS.semantic.warning; // Yellow
  return COLORS.semantic.error; // Red
};

// Rating to Text
export const getRatingText = (rating: number): string => {
  if (rating >= 4.5) return 'Excellent';
  if (rating >= 4.0) return 'Very Good';
  if (rating >= 3.5) return 'Good';
  if (rating >= 3.0) return 'Fair';
  return 'Needs Improvement';
};

// Get Feature Icon Color
export const getFeatureColor = (category: 'accessibility' | 'inclusion' | 'neurodiversity' | 'safety'): string => {
  switch (category) {
    case 'accessibility':
      return COLORS.primary.blue;
    case 'inclusion':
      return COLORS.primary.purple;
    case 'neurodiversity':
      return COLORS.primary.green;
    case 'safety':
      return COLORS.secondary.cautionOrange;
    default:
      return COLORS.secondary.neutralGray;
  }
};
