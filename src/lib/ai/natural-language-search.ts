import { optimizedOpenAIRequest, parseOpenAIResponse } from './openai-config';
import { UserContext } from './context-analyzer';

export interface SearchIntent {
  primaryIntent: string;
  placeTypes: string[];
  features: string[];
  distance: {
    mode: 'walking' | 'driving' | 'transit';
    radius?: number;
  };
  timing: {
    openNow?: boolean;
    specificHours?: string;
  };
  rating?: number;
  urgency: 'low' | 'medium' | 'high';
  implicitFilters: string[];
  locationContext?: string;
}

/**
 * Convert natural language query to structured search parameters
 */
export async function processNaturalLanguageQuery(
  query: string,
  userContext: Partial<UserContext>
): Promise<SearchIntent> {
  const searchPrompt = `
Convert this natural language query into structured search parameters for safe spaces:

QUERY: "${query}"

USER CONTEXT:
- Location: ${userContext.location ? `${userContext.location.lat}, ${userContext.location.lng}` : 'Unknown'}
- Time: ${userContext.time || 'Current time'}
- Day: ${userContext.dayOfWeek || 'Unknown'}
- Preferences: ${userContext.preferences?.join(', ') || 'None'}
- Accessibility Needs: ${userContext.accessibilityNeeds?.join(', ') || 'None'}

AVAILABLE FILTERS:
- place_type: cafe, restaurant, park, library, community_center, store, entertainment, healthcare, worship, gym
- features: wheelchair_accessible, quiet, lgbtq_friendly, sensory_friendly, gender_neutral_restroom, well_lit, outdoor_seating, wifi, parking
- distance: walking (0-2km), driving (0-10km), transit (0-5km), or specific radius in meters
- timing: open_now, specific_hours (e.g., "open at 8am")
- rating: minimum rating (1-5)

EXTRACTION TASK:
1. Identify PRIMARY INTENT (what the user really wants to do)
2. Extract IMPLICIT FILTERS (unstated but important based on context)
3. Determine LOCATION CONTEXT (if location hints are in query)
4. Assess URGENCY LEVEL (low, medium, high)

EXAMPLE CONVERSIONS:
- "quiet cafe near me" → place_type: cafe, features: quiet, distance: walking, open_now: true
- "wheelchair accessible restaurant" → place_type: restaurant, features: wheelchair_accessible
- "somewhere safe to relax" → place_type: park/cafe, features: well_lit, quiet, urgency: medium
- "lgbtq friendly gym" → place_type: gym, features: lgbtq_friendly
- "emergency counseling" → place_type: healthcare, urgency: high, open_now: true

Respond in JSON format:
{
  "primaryIntent": "brief description of what user wants",
  "placeTypes": ["type1", "type2"],
  "features": ["feature1", "feature2"],
  "distance": {
    "mode": "walking|driving|transit",
    "radius": number_in_meters
  },
  "timing": {
    "openNow": boolean,
    "specificHours": "optional time string"
  },
  "rating": number,
  "urgency": "low|medium|high",
  "implicitFilters": ["implicit_filter1"],
  "locationContext": "extracted location if mentioned"
}
`;

  try {
    const cacheKey = `nlp-query-${query}-${JSON.stringify(userContext)}`;
    const response = await optimizedOpenAIRequest(searchPrompt, {
      cacheKey,
      model: 'gpt-4',
      temperature: 0.2,
      maxTokens: 800,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result) {
      throw new Error('Failed to parse NLP response');
    }

    return result;
  } catch (error) {
    console.error('Error processing natural language query:', error);
    
    // Fallback to keyword-based parsing
    return parseQueryKeywords(query, userContext);
  }
}

/**
 * Fallback keyword-based query parsing
 */
function parseQueryKeywords(
  query: string,
  userContext: Partial<UserContext>
): SearchIntent {
  const lowerQuery = query.toLowerCase();
  
  const intent: SearchIntent = {
    primaryIntent: query,
    placeTypes: [],
    features: [],
    distance: {
      mode: 'walking',
      radius: 2000,
    },
    timing: {},
    urgency: 'medium',
    implicitFilters: [],
  };

  // Place type keywords
  const placeTypeKeywords: Record<string, string> = {
    cafe: 'cafe',
    coffee: 'cafe',
    restaurant: 'restaurant',
    food: 'restaurant',
    eat: 'restaurant',
    park: 'park',
    outdoor: 'park',
    library: 'library',
    study: 'library',
    gym: 'gym',
    workout: 'gym',
    store: 'store',
    shop: 'store',
  };

  for (const [keyword, type] of Object.entries(placeTypeKeywords)) {
    if (lowerQuery.includes(keyword)) {
      intent.placeTypes.push(type);
    }
  }

  // Feature keywords
  const featureKeywords: Record<string, string> = {
    quiet: 'quiet',
    wheelchair: 'wheelchair_accessible',
    accessible: 'wheelchair_accessible',
    lgbtq: 'lgbtq_friendly',
    'gender neutral': 'gender_neutral_restroom',
    wifi: 'wifi',
    parking: 'parking',
    outdoor: 'outdoor_seating',
    sensory: 'sensory_friendly',
  };

  for (const [keyword, feature] of Object.entries(featureKeywords)) {
    if (lowerQuery.includes(keyword)) {
      intent.features.push(feature);
    }
  }

  // Distance keywords
  if (lowerQuery.includes('near me') || lowerQuery.includes('nearby')) {
    intent.distance.mode = 'walking';
    intent.distance.radius = 1000;
  } else if (lowerQuery.includes('drive') || lowerQuery.includes('driving')) {
    intent.distance.mode = 'driving';
    intent.distance.radius = 5000;
  }

  // Timing keywords
  if (lowerQuery.includes('open now') || lowerQuery.includes('right now')) {
    intent.timing.openNow = true;
  }

  // Urgency keywords
  if (lowerQuery.includes('urgent') || lowerQuery.includes('emergency') || lowerQuery.includes('now')) {
    intent.urgency = 'high';
  }

  // Default to cafe if no place type specified
  if (intent.placeTypes.length === 0) {
    intent.placeTypes = ['cafe', 'restaurant'];
  }

  return intent;
}

/**
 * Expand search query with semantic understanding
 */
export async function expandSearchQuery(
  query: string,
  userContext: Partial<UserContext>
): Promise<{
  primaryTerm: string;
  synonyms: string[];
  relatedTerms: string[];
  impliedNeeds: string[];
  culturalVariations: string[];
}> {
  const expansionPrompt = `
Expand this search query for safe spaces with related terms and concepts:

ORIGINAL QUERY: "${query}"
USER CONTEXT: ${JSON.stringify(userContext)}

Consider:
1. Synonyms and related terms (e.g., "cafe" → "coffee shop", "bistro")
2. Implied needs based on context (e.g., "study space" → need for WiFi, quiet, power outlets)
3. Cultural and regional variations (e.g., "pub" in UK vs "bar" in US)
4. Accessibility considerations based on user needs
5. Safety implications (e.g., "evening" → well-lit spaces)

Respond in JSON format:
{
  "primaryTerm": "main search term",
  "synonyms": ["synonym1", "synonym2"],
  "relatedTerms": ["related1", "related2"],
  "impliedNeeds": ["implied_need1", "implied_need2"],
  "culturalVariations": ["variation1", "variation2"]
}
`;

  try {
    const response = await optimizedOpenAIRequest(expansionPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.3,
      maxTokens: 500,
    });

    return parseOpenAIResponse(response) || getDefaultExpansion(query);
  } catch (error) {
    console.error('Error expanding search query:', error);
    return getDefaultExpansion(query);
  }
}

function getDefaultExpansion(query: string): {
  primaryTerm: string;
  synonyms: string[];
  relatedTerms: string[];
  impliedNeeds: string[];
  culturalVariations: string[];
} {
  return {
    primaryTerm: query,
    synonyms: [],
    relatedTerms: [],
    impliedNeeds: [],
    culturalVariations: [],
  };
}

/**
 * Generate search suggestions based on partial input
 */
export async function generateSearchSuggestions(
  partialQuery: string,
  userContext: Partial<UserContext>
): Promise<string[]> {
  const suggestionPrompt = `
Generate search suggestions for safe space discovery:

PARTIAL INPUT: "${partialQuery}"
USER CONTEXT: ${JSON.stringify(userContext)}

Generate 5 helpful, contextually relevant search suggestions that complete or enhance this query.

Consider:
- User's accessibility needs and preferences
- Current time and location context
- Common safe space search patterns
- Inclusive and respectful language

Respond with JSON array of strings:
["suggestion1", "suggestion2", "suggestion3", "suggestion4", "suggestion5"]
`;

  try {
    const response = await optimizedOpenAIRequest(suggestionPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.4,
      maxTokens: 300,
    });

    return parseOpenAIResponse(response) || getDefaultSuggestions(partialQuery);
  } catch (error) {
    console.error('Error generating suggestions:', error);
    return getDefaultSuggestions(partialQuery);
  }
}

function getDefaultSuggestions(partialQuery: string): string[] {
  const common = [
    'quiet cafe near me',
    'wheelchair accessible restaurant',
    'lgbtq friendly spaces',
    'sensory friendly stores',
    'safe parks nearby',
  ];

  if (!partialQuery) return common;

  return common.filter(s => s.toLowerCase().includes(partialQuery.toLowerCase()));
}
