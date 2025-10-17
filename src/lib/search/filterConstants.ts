/**
 * Search Filter Constants
 * 
 * Common values for search filters
 */

export const SPECIALTIES = [
  'Anxiety',
  'Depression',
  'Trauma',
  'PTSD',
  'OCD',
  'ADHD',
  'Bipolar Disorder',
  'Eating Disorders',
  'Addiction',
  'Substance Abuse',
  'Relationship Issues',
  'Couples Therapy',
  'Family Therapy',
  'Grief and Loss',
  'Stress Management',
  'Life Transitions',
  'Self Esteem',
  'Anger Management',
  'Chronic Illness',
  'Chronic Pain',
  'Sleep Disorders',
  'Career Counseling',
  'LGBTQ+ Issues',
  'Cultural Issues',
  'Parenting Issues',
  'Child Therapy',
  'Adolescent Therapy'
];

export const TREATMENT_APPROACHES = [
  'Cognitive Behavioral Therapy (CBT)',
  'Dialectical Behavior Therapy (DBT)',
  'EMDR',
  'Psychodynamic Therapy',
  'Psychoanalytic Therapy',
  'Mindfulness-Based Therapy',
  'Acceptance and Commitment Therapy (ACT)',
  'Solution-Focused Therapy',
  'Narrative Therapy',
  'Humanistic Therapy',
  'Existential Therapy',
  'Family Systems Therapy',
  'Attachment-Based Therapy',
  'Play Therapy',
  'Art Therapy',
  'Music Therapy',
  'Group Therapy',
  'Couples Therapy',
  'Interpersonal Therapy'
];

export const POPULATIONS_SERVED = [
  'Adults',
  'Young Adults (18-25)',
  'Adolescents (13-17)',
  'Children (6-12)',
  'Seniors (65+)',
  'LGBTQ+',
  'BIPOC',
  'Veterans',
  'First Responders',
  'Healthcare Workers',
  'Students',
  'Athletes',
  'Artists/Creatives',
  'Immigrants',
  'Refugees',
  'Adoptees',
  'People with Disabilities'
];

export const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Italian',
  'Portuguese',
  'Russian',
  'Chinese (Mandarin)',
  'Chinese (Cantonese)',
  'Japanese',
  'Korean',
  'Arabic',
  'Hindi',
  'Vietnamese',
  'Tagalog',
  'Polish',
  'Greek',
  'Hebrew',
  'Persian (Farsi)',
  'Turkish'
];

export const INSURANCE_PROVIDERS = [
  'Aetna',
  'Anthem',
  'Blue Cross Blue Shield',
  'Cigna',
  'UnitedHealthcare',
  'Humana',
  'Kaiser Permanente',
  'Medicare',
  'Medicaid',
  'Tricare',
  'Optum',
  'Beacon Health',
  'Magellan Health',
  'Bright Health',
  'Oscar Health',
  'Ambetter',
  'Out of Network (Self-Pay)'
];

export const ACCESSIBILITY_FEATURES = [
  'Wheelchair Accessible',
  'Elevator Access',
  'Accessible Parking',
  'Accessible Restrooms',
  'Service Animals Welcome',
  'ASL Interpreter Available',
  'Large Print Materials',
  'Braille Materials',
  'Hearing Loop System',
  'Gender-Neutral Restrooms',
  'Quiet/Sensory-Friendly Space',
  'Step-Free Access'
];

export const SESSION_FORMATS = [
  'In-Person',
  'Video Call',
  'Phone Call',
  'Online Chat',
  'Email Support',
  'Group Sessions',
  'Workshops',
  'Intensive Outpatient',
  'Partial Hospitalization'
];

export const PROVIDER_TYPES = [
  { value: 'individual_therapist', label: 'Individual Therapist' },
  { value: 'group_practice', label: 'Group Practice' },
  { value: 'community_center', label: 'Community Center' },
  { value: 'crisis_center', label: 'Crisis Center' },
  { value: 'support_group', label: 'Support Group' },
  { value: 'hospital', label: 'Hospital/Medical Center' },
  { value: 'online_service', label: 'Online Service' }
];

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'distance', label: 'Nearest First' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price', label: 'Lowest Price' },
  { value: 'trust_score', label: 'Most Trusted' }
];

export const DISTANCE_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
  { value: 100, label: '100 km' }
];

export const PRICE_RANGES = [
  { min: 0, max: 75, label: 'Under $75' },
  { min: 75, max: 150, label: '$75 - $150' },
  { min: 150, max: 250, label: '$150 - $250' },
  { min: 250, max: 9999, label: 'Over $250' }
];
