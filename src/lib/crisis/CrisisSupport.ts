/**
 * Crisis Support Engine
 * Provides immediate access to crisis resources, hotlines, emergency services,
 * and crisis detection based on user behavior and content analysis.
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'
);

// ==================== Types ====================

export interface CrisisResource {
  id: string;
  name: string;
  type: 'hotline' | 'text_line' | 'chat' | 'emergency' | 'website';
  description: string;
  phone?: string;
  phone_alternative?: string;
  sms?: string;
  email?: string;
  website?: string;
  availability: '24/7' | 'business_hours' | 'limited';
  languages: string[];
  specialties: string[];
  region?: string;
  country: string;
  is_free: boolean;
  is_confidential: boolean;
  response_time?: string;
  notes?: string;
  created_at?: string;
}

export interface CrisisDetection {
  detected: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  keywords: string[];
  confidence: number;
  recommendations: string[];
  immediateAction?: string;
}

export interface CrisisRequest {
  urgency: 'immediate' | 'urgent' | 'moderate' | 'planning';
  concerns?: string[];
  location?: {
    latitude: number;
    longitude: number;
  };
  country?: string;
  language?: string;
  preferredContactMethod?: 'phone' | 'text' | 'chat' | 'any';
}

export interface EmergencyContact {
  type: 'emergency' | 'police' | 'ambulance' | 'fire';
  number: string;
  country: string;
  description: string;
}

// ==================== Crisis Keywords ====================

const CRISIS_KEYWORDS = {
  critical: [
    'suicide',
    'kill myself',
    'end my life',
    'want to die',
    'better off dead',
    'no reason to live',
    'suicide plan',
    'goodbye',
    'final message',
  ],
  high: [
    'self harm',
    'hurt myself',
    'cutting',
    'overdose',
    'pills',
    "can't go on",
    'hopeless',
    'no way out',
    'unbearable pain',
  ],
  medium: [
    'depressed',
    'worthless',
    'hate myself',
    'give up',
    'dark thoughts',
    'intrusive thoughts',
    'panic attack',
    'crisis',
  ],
  low: [
    'struggling',
    'difficult time',
    'overwhelmed',
    'anxious',
    'stressed',
    'need help',
    'not okay',
  ],
};

// ==================== Emergency Numbers by Country ====================

const EMERGENCY_NUMBERS: Record<string, EmergencyContact[]> = {
  IN: [
    {
      type: 'emergency',
      number: '112',
      country: 'IN',
      description: 'National Emergency Number (Police, Fire, Medical)',
    },
    {
      type: 'police',
      number: '100',
      country: 'IN',
      description: 'Police Emergency',
    },
    {
      type: 'ambulance',
      number: '102',
      country: 'IN',
      description: 'Ambulance Services',
    },
    {
      type: 'emergency',
      number: '181',
      country: 'IN',
      description: 'Women Helpline',
    },
  ],
  US: [
    {
      type: 'emergency',
      number: '911',
      country: 'US',
      description: 'Emergency Services (Police, Fire, Medical)',
    },
    {
      type: 'emergency',
      number: '988',
      country: 'US',
      description: 'Suicide & Crisis Lifeline',
    },
  ],
  UK: [
    {
      type: 'emergency',
      number: '999',
      country: 'UK',
      description: 'Emergency Services',
    },
    {
      type: 'emergency',
      number: '111',
      country: 'UK',
      description: 'NHS Non-Emergency',
    },
  ],
  CA: [
    {
      type: 'emergency',
      number: '911',
      country: 'CA',
      description: 'Emergency Services',
    },
    {
      type: 'emergency',
      number: '988',
      country: 'CA',
      description: 'Suicide Crisis Helpline',
    },
  ],
  AU: [
    {
      type: 'emergency',
      number: '000',
      country: 'AU',
      description: 'Emergency Services',
    },
  ],
};

// ==================== Pre-configured Crisis Resources ====================

const BUILT_IN_CRISIS_RESOURCES: CrisisResource[] = [
  // INDIA - Priority for trial launch
  {
    id: 'aasra-india',
    name: 'AASRA Suicide Prevention Helpline',
    type: 'hotline',
    description:
      'India\'s leading suicide prevention helpline providing 24/7 emotional support and crisis intervention.',
    phone: '+91-22-27546669',
    email: 'aasrahelpline@yahoo.com',
    website: 'http://www.aasra.info',
    availability: '24/7',
    languages: ['English', 'Hindi'],
    specialties: ['Suicide Prevention', 'Crisis Intervention', 'Emotional Support', 'Mental Health'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'vandrevala-foundation',
    name: 'Vandrevala Foundation Mental Health Helpline',
    type: 'hotline',
    description:
      '24/7 multilingual crisis support and counseling for mental health issues across India.',
    phone: '1860-2662-345',
    phone_alternative: '1800-2333-330',
    website: 'https://www.vandrevalafoundation.com',
    availability: '24/7',
    languages: ['English', 'Hindi', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Gujarati', 'Marathi'],
    specialties: ['Mental Health', 'Crisis Support', 'Depression', 'Anxiety', 'Counseling'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'nimhans-helpline',
    name: 'NIMHANS Helpline',
    type: 'hotline',
    description:
      'National Institute of Mental Health and Neuro Sciences crisis helpline for psychiatric emergencies.',
    phone: '080-46110007',
    website: 'https://nimhans.ac.in',
    availability: 'business_hours',
    languages: ['English', 'Hindi', 'Kannada'],
    specialties: ['Psychiatric Care', 'Mental Health', 'Crisis Intervention', 'Professional Support'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Within 24 hours',
  },
  {
    id: 'icall-tiss',
    name: 'iCall - TISS Helpline',
    type: 'hotline',
    description:
      'Tata Institute of Social Sciences psychosocial helpline providing counseling and emotional support.',
    phone: '022-25521111',
    email: 'icall@tiss.edu',
    website: 'https://icallhelpline.org',
    availability: 'limited',
    languages: ['English', 'Hindi', 'Marathi'],
    specialties: ['Emotional Support', 'Counseling', 'Mental Health', 'Stress Management'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Same day',
    notes: 'Available Monday-Saturday, 8:00 AM - 10:00 PM IST',
  },
  {
    id: 'sneha-india',
    name: 'SNEHA Foundation',
    type: 'hotline',
    description:
      'Chennai-based suicide prevention center providing emotional support and counseling.',
    phone: '044-24640050',
    email: 'help@snehaindia.org',
    website: 'http://www.snehaindia.org',
    availability: '24/7',
    languages: ['English', 'Tamil', 'Hindi'],
    specialties: ['Suicide Prevention', 'Emotional Support', 'Crisis Counseling'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'cooj-mental-health',
    name: 'Cooj Mental Health Foundation',
    type: 'hotline',
    description:
      'Provides mental health support and counseling across multiple Indian cities.',
    phone: '0832-2252525',
    website: 'https://www.cooj.org',
    availability: 'business_hours',
    languages: ['English', 'Hindi', 'Konkani', 'Marathi'],
    specialties: ['Mental Health', 'Depression', 'Anxiety', 'Counseling'],
    country: 'IN',
    is_free: true,
    is_confidential: true,
    response_time: 'Within 48 hours',
    notes: 'Available Monday-Friday, 9:00 AM - 6:00 PM IST',
  },
  {
    id: 'fortis-stress-helpline',
    name: 'Fortis Stress Helpline',
    type: 'hotline',
    description:
      'Mental health support by Fortis Healthcare professionals.',
    phone: '+91-8376804102',
    website: 'https://www.fortishealthcare.com',
    availability: 'business_hours',
    languages: ['English', 'Hindi'],
    specialties: ['Stress Management', 'Mental Health', 'Professional Counseling'],
    country: 'IN',
    is_free: false,
    is_confidential: true,
    response_time: 'Within 24 hours',
    notes: 'Available Monday-Saturday, 9:00 AM - 6:00 PM IST',
  },

  // UNITED STATES
  {
    id: 'nsc-988',
    name: '988 Suicide & Crisis Lifeline',
    type: 'hotline',
    description:
      'Free, confidential support 24/7 for people in distress, prevention and crisis resources.',
    phone: '988',
    sms: '988',
    website: 'https://988lifeline.org',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['Suicide Prevention', 'Mental Health Crisis', 'Emotional Support'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'crisis-text-line',
    name: 'Crisis Text Line',
    type: 'text_line',
    description: 'Free, 24/7 crisis support via text message. Text HOME to 741741.',
    sms: '741741',
    website: 'https://www.crisistextline.org',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['Crisis Support', 'Suicide Prevention', 'Mental Health'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Under 5 minutes',
  },
  {
    id: 'samhsa-helpline',
    name: 'SAMHSA National Helpline',
    type: 'hotline',
    description:
      'Free, confidential, 24/7 treatment referral and information service for mental health and substance use disorders.',
    phone: '1-800-662-4357',
    website: 'https://www.samhsa.gov/find-help/national-helpline',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['Mental Health', 'Substance Abuse', 'Treatment Referral'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'trevor-project',
    name: 'The Trevor Project',
    type: 'hotline',
    description:
      '24/7 suicide prevention and crisis intervention for LGBTQ+ young people.',
    phone: '1-866-488-7386',
    sms: '678678',
    website: 'https://www.thetrevorproject.org',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['LGBTQ+ Support', 'Suicide Prevention', 'Youth Crisis'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'veterans-crisis',
    name: 'Veterans Crisis Line',
    type: 'hotline',
    description: 'Free, confidential support for veterans and their families.',
    phone: '988 (Press 1)',
    sms: '838255',
    website: 'https://www.veteranscrisisline.net',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['Veterans Support', 'PTSD', 'Military Crisis'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'nami-helpline',
    name: 'NAMI HelpLine',
    type: 'hotline',
    description: 'Free information, resources, and support for mental health conditions.',
    phone: '1-800-950-6264',
    website: 'https://www.nami.org/help',
    availability: 'business_hours',
    languages: ['English', 'Spanish'],
    specialties: ['Mental Health', 'Support Groups', 'Education'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Same day',
  },
  {
    id: 'domestic-violence',
    name: 'National Domestic Violence Hotline',
    type: 'hotline',
    description: '24/7 support for victims and survivors of domestic violence.',
    phone: '1-800-799-7233',
    sms: 'Text START to 88788',
    website: 'https://www.thehotline.org',
    availability: '24/7',
    languages: ['English', 'Spanish', '200+ languages via interpreter'],
    specialties: ['Domestic Violence', 'Abuse', 'Safety Planning'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
  {
    id: 'rape-abuse-incest',
    name: 'RAINN National Sexual Assault Hotline',
    type: 'hotline',
    description: '24/7 support for survivors of sexual assault and their loved ones.',
    phone: '1-800-656-4673',
    website: 'https://www.rainn.org',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    specialties: ['Sexual Assault', 'Abuse', 'Trauma Support'],
    country: 'US',
    is_free: true,
    is_confidential: true,
    response_time: 'Immediate',
  },
];

// ==================== Crisis Support Engine ====================

export class CrisisSupport {
  /**
   * Detect potential crisis from text content
   */
  static detectCrisis(text: string): CrisisDetection {
    const lowerText = text.toLowerCase();
    const detectedKeywords: string[] = [];
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let confidence = 0;

    // Check for critical keywords
    for (const keyword of CRISIS_KEYWORDS.critical) {
      if (lowerText.includes(keyword.toLowerCase())) {
        detectedKeywords.push(keyword);
        severity = 'critical';
        confidence = Math.min(confidence + 0.3, 1.0);
      }
    }

    // Check for high severity keywords
    if (severity !== 'critical') {
      for (const keyword of CRISIS_KEYWORDS.high) {
        if (lowerText.includes(keyword.toLowerCase())) {
          detectedKeywords.push(keyword);
          if (severity !== 'high') severity = 'high';
          confidence = Math.min(confidence + 0.2, 0.9);
        }
      }
    }

    // Check for medium severity keywords
    if (severity === 'low') {
      for (const keyword of CRISIS_KEYWORDS.medium) {
        if (lowerText.includes(keyword.toLowerCase())) {
          detectedKeywords.push(keyword);
          severity = 'medium';
          confidence = Math.min(confidence + 0.15, 0.7);
        }
      }
    }

    // Check for low severity keywords
    if (severity === 'low') {
      for (const keyword of CRISIS_KEYWORDS.low) {
        if (lowerText.includes(keyword.toLowerCase())) {
          detectedKeywords.push(keyword);
          confidence = Math.min(confidence + 0.1, 0.5);
        }
      }
    }

    const detected = detectedKeywords.length > 0;

    // Generate recommendations based on severity
    let recommendations: string[] = [];
    let immediateAction: string | undefined;

    if (severity === 'critical') {
      immediateAction = 'If you are in immediate danger, please call 911 (US) or your local emergency number';
      recommendations = [
        'Call 988 Suicide & Crisis Lifeline immediately',
        'Text HOME to 741741 for Crisis Text Line',
        'Go to nearest emergency room',
        'Call 911 if in immediate danger',
        'Contact a trusted friend or family member',
      ];
    } else if (severity === 'high') {
      recommendations = [
        'Contact 988 Suicide & Crisis Lifeline: 988',
        'Text Crisis Text Line: 741741',
        'Reach out to a mental health professional',
        'Contact a trusted support person',
        'Consider emergency services if needed',
      ];
    } else if (severity === 'medium') {
      recommendations = [
        'Consider speaking with a mental health professional',
        'Contact NAMI HelpLine: 1-800-950-6264',
        'Reach out to a trusted friend or counselor',
        'Explore therapy or support group options',
        'Practice self-care and coping strategies',
      ];
    } else if (detected) {
      recommendations = [
        'Consider scheduling an appointment with a therapist',
        'Explore mental health resources',
        'Talk to someone you trust',
        'Practice stress management techniques',
      ];
    }

    return {
      detected,
      severity,
      keywords: detectedKeywords,
      confidence,
      recommendations,
      immediateAction,
    };
  }

  /**
   * Get crisis resources based on user needs
   */
  static async getCrisisResources(request: CrisisRequest): Promise<CrisisResource[]> {
    try {
      // Start with built-in resources
      let resources = [...BUILT_IN_CRISIS_RESOURCES];

      // Try to fetch from database (if crisis_resources table exists)
      try {
        const { data: dbResources, error } = await supabase
          .from('crisis_resources')
          .select('*')
          .eq('is_active', true)
          .order('priority', { ascending: false });

        if (!error && dbResources) {
          resources = [...dbResources, ...resources];
        }
      } catch (err) {
        // Database table might not exist yet, use built-in resources
        console.log('Using built-in crisis resources');
      }

      // Filter by urgency
      if (request.urgency === 'immediate' || request.urgency === 'urgent') {
        resources = resources.filter((r) => r.availability === '24/7');
      }

      // Filter by country
      if (request.country) {
        resources = resources.filter((r) => r.country === request.country);
      }

      // Filter by language
      if (request.language) {
        resources = resources.filter((r) =>
          r.languages.some((lang) => lang.toLowerCase().includes(request.language!.toLowerCase()))
        );
      }

      // Filter by preferred contact method
      if (request.preferredContactMethod && request.preferredContactMethod !== 'any') {
        resources = resources.filter((r) => {
          if (request.preferredContactMethod === 'phone') return r.phone;
          if (request.preferredContactMethod === 'text') return r.sms;
          if (request.preferredContactMethod === 'chat') return r.type === 'chat';
          return true;
        });
      }

      // Filter by specialty/concern
      if (request.concerns && request.concerns.length > 0) {
        resources = resources.sort((a, b) => {
          const aMatches = a.specialties.filter((s) =>
            request.concerns!.some((c) =>
              s.toLowerCase().includes(c.toLowerCase())
            )
          ).length;
          const bMatches = b.specialties.filter((s) =>
            request.concerns!.some((c) =>
              s.toLowerCase().includes(c.toLowerCase())
            )
          ).length;
          return bMatches - aMatches;
        });
      }

      // Always prioritize 24/7 resources for immediate needs
      if (request.urgency === 'immediate') {
        resources = resources.sort((a, b) => {
          if (a.availability === '24/7' && b.availability !== '24/7') return -1;
          if (a.availability !== '24/7' && b.availability === '24/7') return 1;
          return 0;
        });
      }

      return resources;
    } catch (error) {
      console.error('Error fetching crisis resources:', error);
      // Return built-in resources as fallback
      return BUILT_IN_CRISIS_RESOURCES;
    }
  }

  /**
   * Get emergency numbers for a country
   */
  static getEmergencyNumbers(countryCode: string): EmergencyContact[] {
    return EMERGENCY_NUMBERS[countryCode] || EMERGENCY_NUMBERS['US'];
  }

  /**
   * Find nearest crisis centers based on location
   */
  static async findNearestCrisisCenters(
    latitude: number,
    longitude: number,
    radiusMiles: number = 25
  ): Promise<any[]> {
    try {
      // Query providers with crisis support capability
      const { data, error } = await supabase
        .from('mental_health_providers')
        .select('*')
        .eq('verified', true)
        .contains('specialties', ['Crisis Intervention'])
        .limit(10);

      if (error) {
        console.error('Error finding crisis centers:', error);
        return [];
      }

      // Calculate distances and filter by radius
      const centersWithDistance = (data || [])
        .map((center: any) => {
          if (!center.location) return null;

          const distance = this.calculateDistance(
            latitude,
            longitude,
            center.location.coordinates[1],
            center.location.coordinates[0]
          );

          return {
            ...center,
            distance,
          };
        })
        .filter((center): center is NonNullable<typeof center> => 
          center !== null && center.distance <= radiusMiles
        )
        .sort((a, b) => a.distance - b.distance);

      return centersWithDistance;
    } catch (error) {
      console.error('Error finding nearest crisis centers:', error);
      return [];
    }
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  private static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 3959; // Earth's radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Log crisis event for analytics and follow-up
   */
  static async logCrisisEvent(data: {
    userId?: string;
    severity: string;
    keywords: string[];
    resourcesProvided: string[];
    immediateHelp: boolean;
  }): Promise<void> {
    try {
      // In production, log to analytics service
      console.log('Crisis event logged:', {
        timestamp: new Date().toISOString(),
        ...data,
      });

      // Could also store in database for follow-up
      // await supabase.from('crisis_events').insert({...});
    } catch (error) {
      console.error('Error logging crisis event:', error);
    }
  }

  /**
   * Get safety plan resources
   */
  static getSafetyPlanResources(): string[] {
    return [
      'Identify warning signs of a crisis',
      'List coping strategies that help',
      'List people and social settings that distract',
      'Contact people who can help',
      'Contact mental health professionals',
      'Remove means of self-harm',
      'Keep environment safe',
    ];
  }

  /**
   * Get coping strategies for immediate relief
   */
  static getCopingStrategies(): string[] {
    return [
      'Deep breathing exercises (4-7-8 technique)',
      'Ground yourself using 5-4-3-2-1 method',
      'Call a trusted friend or family member',
      'Go for a walk in a safe area',
      'Listen to calming music',
      'Write down your feelings',
      'Use a meditation app',
      'Take a warm shower or bath',
      'Engage in physical activity',
      'Practice progressive muscle relaxation',
      'Watch a comforting show or movie',
      'Hold ice cubes in your hands',
      'Smell something pleasant',
      'Pet an animal if available',
    ];
  }

  /**
   * Check if it's an appropriate time for crisis detection
   * (e.g., don't flag during normal search queries)
   */
  static shouldCheckForCrisis(context: string): boolean {
    const contexts = ['message', 'note', 'journal', 'assessment', 'chat'];
    return contexts.includes(context.toLowerCase());
  }
}

export default CrisisSupport;
