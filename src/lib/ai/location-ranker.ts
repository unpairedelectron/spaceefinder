import { optimizedOpenAIRequest, parseOpenAIResponse } from './openai-config';
import { UserContext } from './context-analyzer';

export interface RankedLocation {
  placeId: string;
  name: string;
  score: number;
  reasoning: string;
  distanceMeters: number;
  travelTimeMinutes: number;
  matchedFeatures: string[];
  warnings?: string[];
}

/**
 * Rank locations using AI-powered analysis
 */
export async function rankLocationsWithAI(
  places: any[],
  userLocation: { lat: number; lng: number },
  userPreferences: string[],
  userContext: Partial<UserContext>
): Promise<RankedLocation[]> {
  // Limit to top 20 places to avoid token limits
  const placesToRank = places.slice(0, 20);

  const rankingPrompt = `
Rank these safe spaces for a user based on their preferences and context:

USER PREFERENCES: ${userPreferences.join(', ')}
CURRENT LOCATION: ${userLocation.lat}, ${userLocation.lng}
CURRENT TIME: ${userContext.time || new Date().toLocaleString()}
DAY: ${userContext.dayOfWeek || new Date().toLocaleDateString('en-US', { weekday: 'long' })}
ACCESSIBILITY NEEDS: ${userContext.accessibilityNeeds?.join(', ') || 'None specified'}
URGENCY: ${userContext.urgency || 'medium'}

PLACES TO RANK:
${JSON.stringify(placesToRank.map((p, idx) => ({
  index: idx,
  name: p.name,
  types: p.types,
  rating: p.rating,
  distance: p.distance_meters,
  open_now: p.opening_hours?.open_now,
})), null, 2)}

RANKING CRITERIA (in order of importance):
1. Match with user's stated preferences (40%)
2. Accessibility features matching needs (25%)
3. Distance from current location (15%)
4. Current context appropriateness (time, day, weather) (10%)
5. Rating and popularity (10%)

For each place, provide:
- Score (1-100)
- Reasoning (2-3 sentences)
- Matched features
- Any warnings or concerns

Respond in JSON format:
{
  "rankings": [
    {
      "index": 0,
      "score": 85,
      "reasoning": "explanation",
      "matchedFeatures": ["feature1", "feature2"],
      "warnings": ["optional warning"]
    }
  ]
}
`;

  try {
    const response = await optimizedOpenAIRequest(rankingPrompt, {
      model: 'gpt-4',
      temperature: 0.1,
      maxTokens: 2000,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result?.rankings) {
      throw new Error('Invalid ranking response');
    }

    // Map rankings back to places
    return result.rankings.map((ranking: any) => {
      const place = placesToRank[ranking.index];
      return {
        placeId: place.place_id,
        name: place.name,
        score: ranking.score,
        reasoning: ranking.reasoning,
        distanceMeters: place.distance_meters || 0,
        travelTimeMinutes: Math.ceil((place.distance_meters || 0) / 80), // Rough estimate
        matchedFeatures: ranking.matchedFeatures || [],
        warnings: ranking.warnings,
      };
    });
  } catch (error) {
    console.error('Error ranking locations with AI:', error);
    
    // Fallback to rule-based ranking
    return rankLocationsFallback(placesToRank, userLocation, userPreferences);
  }
}

/**
 * Fallback rule-based ranking
 */
function rankLocationsFallback(
  places: any[],
  userLocation: { lat: number; lng: number },
  userPreferences: string[]
): RankedLocation[] {
  return places.map(place => {
    let score = 50; // Base score

    // Distance scoring (closer is better)
    const distance = place.distance_meters || 0;
    if (distance < 500) score += 20;
    else if (distance < 1000) score += 15;
    else if (distance < 2000) score += 10;
    else if (distance < 5000) score += 5;

    // Rating scoring
    if (place.rating) {
      score += (place.rating - 3) * 10; // Scale rating to 0-20 points
    }

    // Open now bonus
    if (place.opening_hours?.open_now) {
      score += 10;
    }

    // User preferences matching (simple keyword match)
    const placeTypes = (place.types || []).join(' ').toLowerCase();
    userPreferences.forEach(pref => {
      if (placeTypes.includes(pref.toLowerCase())) {
        score += 5;
      }
    });

    return {
      placeId: place.place_id,
      name: place.name,
      score: Math.min(100, Math.max(0, score)),
      reasoning: 'Scored based on distance, rating, and availability',
      distanceMeters: distance,
      travelTimeMinutes: Math.ceil(distance / 80),
      matchedFeatures: [],
    };
  }).sort((a, b) => b.score - a.score);
}

/**
 * Filter locations based on ethical and safety criteria
 */
export async function applyEthicalFilters(
  recommendations: RankedLocation[],
  userContext: Partial<UserContext>
): Promise<RankedLocation[]> {
  const ethicsPrompt = `
Review these safe space recommendations for ethical and safety considerations:

RECOMMENDATIONS:
${JSON.stringify(recommendations.slice(0, 10), null, 2)}

USER CONTEXT:
${JSON.stringify(userContext)}

CHECK FOR:
1. Safety risks (poor lighting, isolated locations, bad neighborhoods)
2. Accessibility mismatches (recommending inaccessible spaces to users with mobility needs)
3. Cultural sensitivity (appropriate for user's identity and needs)
4. Emergency preparedness (for high-urgency situations, are crisis resources available?)
5. Privacy considerations (overly public spaces for sensitive needs)

For each recommendation, determine if it should be:
- KEEP: Safe and appropriate
- FLAG: Keep but add warning
- REMOVE: Unsafe or inappropriate

Respond in JSON format:
{
  "reviews": [
    {
      "placeId": "place_id",
      "action": "KEEP|FLAG|REMOVE",
      "reasoning": "explanation",
      "warning": "optional warning message if FLAG"
    }
  ]
}
`;

  try {
    const response = await optimizedOpenAIRequest(ethicsPrompt, {
      model: 'gpt-4',
      temperature: 0.1,
      maxTokens: 1500,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result?.reviews) {
      return recommendations;
    }

    // Apply ethical filtering
    return recommendations
      .map(rec => {
        const review = result.reviews.find((r: any) => r.placeId === rec.placeId);
        if (!review) return rec;

        if (review.action === 'REMOVE') {
          return null;
        }

        if (review.action === 'FLAG' && review.warning) {
          return {
            ...rec,
            warnings: [...(rec.warnings || []), review.warning],
          };
        }

        return rec;
      })
      .filter((rec): rec is RankedLocation => rec !== null);
  } catch (error) {
    console.error('Error applying ethical filters:', error);
    return recommendations;
  }
}

/**
 * Calculate match score between location and user preferences
 */
export function calculateMatchScore(
  place: any,
  userPreferences: string[],
  accessibilityNeeds: string[]
): number {
  let score = 0;
  const maxScore = 100;

  // Type matching (30 points)
  const placeTypes = place.types || [];
  const preferredTypes = userPreferences.filter(p => 
    ['cafe', 'restaurant', 'park', 'library', 'gym'].includes(p)
  );
  
  const typeMatches = preferredTypes.filter(pt => 
    placeTypes.some((t: string) => t.includes(pt))
  ).length;
  
  score += Math.min(30, typeMatches * 10);

  // Accessibility matching (40 points)
  if (accessibilityNeeds.length > 0) {
    // This would need actual accessibility data from the place
    // For now, assume places with higher ratings are more accessible
    if (place.rating >= 4.0) score += 20;
    if (place.user_ratings_total > 100) score += 10;
  }

  // Rating (20 points)
  if (place.rating) {
    score += (place.rating / 5) * 20;
  }

  // Popularity (10 points)
  if (place.user_ratings_total) {
    if (place.user_ratings_total > 500) score += 10;
    else if (place.user_ratings_total > 100) score += 5;
  }

  return Math.min(maxScore, score);
}
