/**
 * OpenAI-Powered Business Enrichment Service
 * 
 * Uses GPT-4 to:
 * - Analyze reviews and extract accessibility features
 * - Perform sentiment analysis with Indian cultural context
 * - Generate safety scores
 * - Understand local terms and phrases
 */

import OpenAI from 'openai';
import type { GooglePlaceDetails } from './GoogleMapsService';

export interface AIFeatureExtraction {
  accessibility: {
    wheelchairAccess: { detected: boolean; confidence: number; mentions: string[] };
    ramps: { detected: boolean; confidence: number; mentions: string[] };
    elevators: { detected: boolean; confidence: number; mentions: string[] };
    wideDoors: { detected: boolean; confidence: number; mentions: string[] };
    accessibleRestrooms: { detected: boolean; confidence: number; mentions: string[] };
    sensoryFriendly: { detected: boolean; confidence: number; mentions: string[] };
    clearSignage: { detected: boolean; confidence: number; mentions: string[] };
  };
  inclusivity: {
    lgbtqFriendly: { detected: boolean; confidence: number; mentions: string[] };
    familyFriendly: { detected: boolean; confidence: number; mentions: string[] };
    culturallyInclusive: { detected: boolean; confidence: number; mentions: string[] };
    staffBehavior: { rating: number; confidence: number; mentions: string[] };
  };
  safety: {
    security: { rating: number; confidence: number; mentions: string[] };
    cleanliness: { rating: number; confidence: number; mentions: string[] };
    crowdManagement: { rating: number; confidence: number; mentions: string[] };
    emergencyPrep: { rating: number; confidence: number; mentions: string[] };
  };
  indianContext: {
    localCulturalAppropriateness: { rating: number; confidence: number };
    languageSupport: string[]; // ['English', 'Marathi', 'Hindi']
    regionalAccessibility: { rating: number; confidence: number };
    festivalAwareness: { detected: boolean; confidence: number };
  };
}

export interface AISafetyScore {
  overallScore: number; // 0-100
  breakdown: {
    physicalAccessibility: number; // 0-100, 40% weight
    sensoryAccess: number; // 0-100, 25% weight
    inclusion: number; // 0-100, 20% weight
    security: number; // 0-100, 15% weight
  };
  confidence: number; // 0-1
  rationale: string;
}

export interface AIBusinessProfile {
  summary: string;
  features: AIFeatureExtraction;
  safetyScore: AISafetyScore;
  recommendations: string[];
  bestTimeToVisit: string[];
  localTips: string[];
}

export class OpenAIEnrichmentService {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      console.warn('OpenAI API key not configured');
    }
  }

  /**
   * Generate comprehensive business profile using AI
   */
  async generateBusinessProfile(
    placeDetails: GooglePlaceDetails,
    location: 'pune' | 'mumbai'
  ): Promise<AIBusinessProfile | null> {
    if (!this.openai) {
      return null;
    }

    try {
      const prompt = this.buildProfileGenerationPrompt(placeDetails, location);
      
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert accessibility analyst specializing in safe spaces in India. You understand Indian cultural context, regional accessibility standards, and local disability laws.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3, // Lower temperature for more consistent analysis
      });

      const response = completion.choices[0].message.content;
      if (response) {
        return JSON.parse(response) as AIBusinessProfile;
      }

      return null;
    } catch (error) {
      console.error('OpenAI profile generation error:', error);
      return null;
    }
  }

  /**
   * Analyze reviews to extract features and sentiment
   */
  async analyzeReviews(reviews: GooglePlaceDetails['reviews']): Promise<AIFeatureExtraction | null> {
    if (!this.openai || !reviews || reviews.length === 0) {
      return null;
    }

    try {
      const reviewText = reviews
        .map(r => `Rating: ${r.rating}/5\nReview: ${r.text}\nLanguage: ${r.language}`)
        .join('\n\n---\n\n');

      const prompt = `Analyze these Google reviews and extract accessibility, inclusivity, and safety features with confidence scores.

REVIEWS:
${reviewText}

Extract and structure the following with confidence scores (0-1):

1. ACCESSIBILITY FEATURES:
   - Wheelchair access, ramps, elevators, wide doors
   - Accessible restrooms
   - Sensory considerations (noise, lighting)
   - Clear signage

2. INCLUSIVITY INDICATORS:
   - LGBTQ+ friendliness
   - Family-friendly features
   - Cultural inclusivity
   - Staff behavior (1-5 rating)

3. SAFETY FEATURES:
   - Security measures (1-5 rating)
   - Cleanliness (1-5 rating)
   - Crowd management (1-5 rating)
   - Emergency preparedness (1-5 rating)

4. INDIAN-SPECIFIC CONSIDERATIONS:
   - Local cultural appropriateness (1-5 rating)
   - Language support detected (English, Marathi, Hindi)
   - Regional accessibility standards (1-5 rating)
   - Festival awareness

For each feature, provide:
- detected: boolean
- confidence: number (0-1)
- mentions: array of relevant quote snippets

Return as JSON matching the AIFeatureExtraction interface.`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at analyzing reviews to extract accessibility and safety features. You understand Indian cultural context and can identify mentions in English, Hindi, and Marathi transliterated text.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      });

      const response = completion.choices[0].message.content;
      if (response) {
        return JSON.parse(response) as AIFeatureExtraction;
      }

      return null;
    } catch (error) {
      console.error('OpenAI review analysis error:', error);
      return null;
    }
  }

  /**
   * Generate comprehensive safety score
   */
  async generateSafetyScore(
    placeDetails: GooglePlaceDetails,
    features: AIFeatureExtraction
  ): Promise<AISafetyScore | null> {
    if (!this.openai) {
      return null;
    }

    try {
      const prompt = `Generate a comprehensive safety score for this business based on the extracted features.

BUSINESS DATA:
Name: ${placeDetails.name}
Type: ${placeDetails.types.join(', ')}
Rating: ${placeDetails.rating || 'N/A'}/5
Total Reviews: ${placeDetails.user_ratings_total || 0}

EXTRACTED FEATURES:
${JSON.stringify(features, null, 2)}

Calculate a comprehensive safety score (0-100) with the following breakdown:

SAFETY DIMENSIONS:
1. PHYSICAL ACCESSIBILITY (40% weight)
   - Consider wheelchair access, ramps, elevators, wide doors, restrooms
   - Evaluate based on detected features and confidence levels

2. SENSORY & COGNITIVE ACCESS (25% weight)
   - Noise levels, lighting, signage, navigation ease
   - Sensory-friendly considerations

3. INCLUSION & WELCOMING (20% weight)
   - Staff behavior, cultural sensitivity, family-friendly
   - LGBTQ+ friendliness, diversity

4. SAFETY & SECURITY (15% weight)
   - Cleanliness, security presence, emergency prep
   - Crowd management

Return JSON with:
- overallScore: number (0-100)
- breakdown: { physicalAccessibility, sensoryAccess, inclusion, security }
- confidence: number (0-1, based on data quality)
- rationale: string explaining the score`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a safety and accessibility scoring expert. Provide objective, data-driven scores with clear rationale.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      });

      const response = completion.choices[0].message.content;
      if (response) {
        return JSON.parse(response) as AISafetyScore;
      }

      return null;
    } catch (error) {
      console.error('OpenAI safety score generation error:', error);
      return null;
    }
  }

  /**
   * Build comprehensive prompt for profile generation
   */
  private buildProfileGenerationPrompt(
    placeDetails: GooglePlaceDetails,
    location: 'pune' | 'mumbai'
  ): string {
    const reviewText = placeDetails.reviews
      ? placeDetails.reviews.slice(0, 10).map(r => `${r.rating}/5: ${r.text}`).join('\n')
      : 'No reviews available';

    return `Analyze this business and create a comprehensive safe space profile:

BUSINESS DATA:
Name: ${placeDetails.name}
Address: ${placeDetails.formatted_address}
Location: ${location.toUpperCase()}, India
Type: ${placeDetails.types.join(', ')}
Rating: ${placeDetails.rating || 'N/A'}/5 (${placeDetails.user_ratings_total || 0} reviews)
Price Level: ${placeDetails.price_level ? '$'.repeat(placeDetails.price_level) : 'N/A'}
Phone: ${placeDetails.formatted_phone_number || 'N/A'}
Website: ${placeDetails.website || 'N/A'}

OPERATING HOURS:
${placeDetails.opening_hours?.weekday_text?.join('\n') || 'Not available'}

RECENT REVIEWS:
${reviewText}

CONTEXT: ${location === 'pune' ? 'Pune' : 'Mumbai'}, Maharashtra, India

Provide a comprehensive analysis with:

1. **summary**: 2-3 sentence overview highlighting key accessibility and safety features

2. **features**: Complete AIFeatureExtraction with confidence scores

3. **safetyScore**: Comprehensive 0-100 score with breakdown

4. **recommendations**: Array of actionable recommendations for users

5. **bestTimeToVisit**: When to visit based on crowd patterns, weather, etc.

6. **localTips**: Indian-specific tips (festival times, local customs, language help)

Return as JSON matching AIBusinessProfile interface.`;
  }

  /**
   * Translate review text while preserving cultural context
   */
  async translateReview(
    text: string,
    fromLanguage: string,
    toLanguage: string = 'en'
  ): Promise<string | null> {
    if (!this.openai) {
      return null;
    }

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a translator specializing in Indian languages (Marathi, Hindi). Translate while preserving cultural context, local terms, and sentiment. Explain culturally-specific terms in brackets when needed.`
          },
          {
            role: 'user',
            content: `Translate this ${fromLanguage} review to ${toLanguage}, preserving sentiment and cultural context:\n\n${text}`
          }
        ],
        temperature: 0.3,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Translation error:', error);
      return null;
    }
  }
}

export const openAIEnrichmentService = new OpenAIEnrichmentService();
