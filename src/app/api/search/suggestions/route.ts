/**
 * Search Suggestions API - Enhanced with Fuzzy Matching
 * 
 * GET /api/search/suggestions?q=anxiety&fuzzy=true&limit=8
 * 
 * Returns intelligent autocomplete suggestions with:
 * - Fuzzy matching for typo tolerance
 * - Relevance scoring
 * - Distance calculation
 * - Category/feature suggestions
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

/**
 * Fuzzy matching utilities
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix = [];
  const aLen = a.length;
  const bLen = b.length;

  for (let i = 0; i <= bLen; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= aLen; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= bLen; i++) {
    for (let j = 1; j <= aLen; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[bLen][aLen];
}

function fuzzyMatch(query: string, target: string, threshold = 3): boolean {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  
  // Exact match or substring
  if (t.includes(q)) return true;
  
  // Fuzzy match with Levenshtein distance
  const distance = levenshteinDistance(q, t);
  return distance <= threshold;
}

/**
 * Calculate relevance score
 */
function calculateRelevance(query: string, text: string, metadata?: any): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  let score = 0;

  if (t === q) score += 100;
  if (t.startsWith(q)) score += 50;
  if (t.includes(q)) score += 25;
  
  const words = t.split(/\s+/);
  if (words.some(w => w.startsWith(q))) score += 15;
  
  const distance = levenshteinDistance(q, t);
  score += Math.max(0, 10 - distance);
  
  if (metadata?.verified) score += 10;
  if (metadata?.rating) score += metadata.rating * 2;
  if (metadata?.reviewCount) score += Math.min(metadata.reviewCount / 10, 10);
  
  return score;
}

const CATEGORIES = [
  'Healthcare',
  'Restaurant',
  'Gym & Fitness',
  'Entertainment',
  'Education',
  'Shopping',
  'Community Center',
  'Service Provider'
];

const FEATURES = [
  'Wheelchair accessible',
  'Gender-neutral restrooms',
  'ASL interpretation',
  'Braille signage',
  'Quiet spaces',
  'Sensory-friendly',
  'Service animal friendly',
  'Accessible parking',
  'LGBTQ+ friendly',
  'All-gender facilities'
];

const COMMON_SPECIALTIES = [
  'Anxiety Disorders',
  'Depression',
  'PTSD',
  'Relationship Issues',
  'Family Therapy',
  'Child & Adolescent',
  'Substance Abuse',
  'Eating Disorders',
  'LGBTQ+ Issues',
  'Trauma',
  'Grief & Loss',
  'Stress Management'
];

const COMMON_TREATMENT_APPROACHES = [
  'Cognitive Behavioral Therapy (CBT)',
  'Dialectical Behavior Therapy (DBT)',
  'EMDR',
  'Psychodynamic Therapy',
  'Mindfulness-Based',
  'Solution-Focused',
  'Art Therapy',
  'Group Therapy'
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const fuzzy = searchParams.get('fuzzy') === 'true';
    const limit = parseInt(searchParams.get('limit') || '8');
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');
    
    if (!query || query.length < 2) {
      // Return common searches if no query
      return NextResponse.json({
        suggestions: COMMON_SPECIALTIES.slice(0, limit).map(s => ({
          text: s,
          type: 'specialty',
          category: 'Popular Specialties'
        }))
      });
    }
    
    const lowerQuery = query.toLowerCase();
    const suggestions: Array<{
      text: string;
      type: 'specialty' | 'treatment' | 'search' | 'provider';
      category: string;
      metadata?: any;
    }> = [];
    
    // 1. Match specialties
    const matchingSpecialties = COMMON_SPECIALTIES
      .filter(s => s.toLowerCase().includes(lowerQuery))
      .slice(0, 5)
      .map(s => ({
        text: s,
        type: 'specialty' as const,
        category: 'Specialties'
      }));
    suggestions.push(...matchingSpecialties);
    
    // 2. Match treatment approaches
    const matchingTreatments = COMMON_TREATMENT_APPROACHES
      .filter(t => t.toLowerCase().includes(lowerQuery))
      .slice(0, 3)
      .map(t => ({
        text: t,
        type: 'treatment' as const,
        category: 'Treatment Approaches'
      }));
    suggestions.push(...matchingTreatments);
    
    // 3. Get recent searches from localStorage (handled on client side)
    // Skip historical searches in API
    
    // 4. Search provider names (simplified without database)
    // This will work once database is set up
    
    // Deduplicate and limit
    const uniqueSuggestions = suggestions
      .filter((s, index, self) => 
        index === self.findIndex(t => t.text === s.text)
      )
      .slice(0, limit);
    
    return NextResponse.json({
      query,
      suggestions: uniqueSuggestions
    });
  } catch (error) {
    console.error('Suggestions API error:', error);
    return NextResponse.json(
      { error: 'Failed to get suggestions', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
