import openai, { optimizedOpenAIRequest, parseOpenAIResponse } from './openai-config';

export interface UserContext {
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  time: string;
  dayOfWeek: string;
  weather?: {
    condition: string;
    temperature: number;
  };
  preferences: string[];
  recentVisits?: string[];
  urgency?: 'low' | 'medium' | 'high';
  accessibilityNeeds?: string[];
  searchHistory?: string[];
}

export interface ContextAnalysisResult {
  recommendedCategories: Array<{
    category: string;
    priority: number;
    reasoning: string;
  }>;
  priorityFeatures: string[];
  safetyConsiderations: string[];
  timingRecommendations: string;
  urgencyLevel: 'low' | 'medium' | 'high';
}

/**
 * Analyze user context and provide intelligent recommendations
 */
export async function analyzeUserContext(
  userData: UserContext
): Promise<ContextAnalysisResult> {
  const contextPrompt = `
Analyze this user's situation and recommend appropriate safe space types:

USER CONTEXT:
- Location: ${userData.location.address || `${userData.location.lat}, ${userData.location.lng}`}
- Current Time: ${userData.time}
- Day: ${userData.dayOfWeek}
- Weather: ${userData.weather ? `${userData.weather.condition}, ${userData.weather.temperature}°F` : 'Unknown'}
- Previous Preferences: ${userData.preferences.join(', ')}
- Recent Activity: ${userData.recentVisits?.join(', ') || 'None'}
- Urgency Level: ${userData.urgency || 'medium'}
- Accessibility Needs: ${userData.accessibilityNeeds?.join(', ') || 'None specified'}

AVAILABLE SAFE SPACE CATEGORIES:
1. Restaurants/Cafes - Dining, socializing, working
2. Parks/Outdoor - Nature, exercise, relaxation
3. Libraries/Study - Quiet work, learning, reading
4. Community Centers - Social activities, support services
5. Retail/Stores - Shopping, browsing
6. Entertainment - Movies, museums, cultural activities
7. Healthcare - Medical, mental health, wellness
8. Crisis Support - Emergency services, counseling, safe havens

TASK:
Based on the context, recommend:
1. Most suitable space types (ranked 1-5 by priority)
2. Specific features to prioritize (wheelchair access, quiet, etc.)
3. Any safety considerations for this time/place
4. Optimal timing suggestions

Respond in JSON format:
{
  "recommendedCategories": [
    {
      "category": "category_name",
      "priority": 1-5,
      "reasoning": "why this category fits the context"
    }
  ],
  "priorityFeatures": ["feature1", "feature2"],
  "safetyConsiderations": ["consideration1", "consideration2"],
  "timingRecommendations": "timing advice",
  "urgencyLevel": "low|medium|high"
}
`;

  try {
    const cacheKey = `context-analysis-${JSON.stringify(userData)}`;
    const response = await optimizedOpenAIRequest(contextPrompt, {
      cacheKey,
      model: 'gpt-4',
      temperature: 0.3,
      maxTokens: 1000,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result) {
      throw new Error('Failed to parse context analysis response');
    }

    return result;
  } catch (error) {
    console.error('Error analyzing user context:', error);
    
    // Fallback to rule-based recommendations
    return getFallbackRecommendations(userData);
  }
}

/**
 * Fallback recommendations using rule-based logic
 */
function getFallbackRecommendations(userData: UserContext): ContextAnalysisResult {
  const hour = new Date(userData.time).getHours();
  const isWeekend = ['Saturday', 'Sunday'].includes(userData.dayOfWeek);
  
  const recommendations: ContextAnalysisResult = {
    recommendedCategories: [],
    priorityFeatures: [],
    safetyConsiderations: [],
    timingRecommendations: '',
    urgencyLevel: userData.urgency || 'medium',
  };

  // Time-based recommendations
  if (hour >= 6 && hour < 11) {
    recommendations.recommendedCategories.push({
      category: 'cafe',
      priority: 5,
      reasoning: 'Morning time - cafes are ideal for breakfast and work',
    });
  } else if (hour >= 11 && hour < 14) {
    recommendations.recommendedCategories.push({
      category: 'restaurant',
      priority: 5,
      reasoning: 'Lunch time - restaurants are most appropriate',
    });
  } else if (hour >= 14 && hour < 17) {
    recommendations.recommendedCategories.push({
      category: 'library',
      priority: 4,
      reasoning: 'Afternoon - good time for quiet work or study',
    });
  } else if (hour >= 17 && hour < 21) {
    recommendations.recommendedCategories.push({
      category: 'restaurant',
      priority: 5,
      reasoning: 'Dinner time - restaurants are most suitable',
    });
  }

  // Weather-based recommendations
  if (userData.weather?.condition?.toLowerCase().includes('rain')) {
    recommendations.recommendedCategories.push({
      category: 'library',
      priority: 4,
      reasoning: 'Rainy weather - indoor quiet spaces are ideal',
    });
    recommendations.safetyConsiderations.push('Consider indoor spaces due to weather');
  }

  // Weekend recommendations
  if (isWeekend) {
    recommendations.recommendedCategories.push({
      category: 'park',
      priority: 4,
      reasoning: 'Weekend - parks are great for relaxation',
    });
  }

  // Accessibility features
  if (userData.accessibilityNeeds) {
    recommendations.priorityFeatures.push(...userData.accessibilityNeeds);
  }

  // Urgency-based features
  if (userData.urgency === 'high') {
    recommendations.priorityFeatures.push('open_now', 'nearby');
    recommendations.safetyConsiderations.push('Prioritizing immediately available spaces');
  }

  return recommendations;
}

/**
 * Infer implicit needs from explicit preferences
 */
export async function inferImplicitNeeds(
  explicitPreferences: string[],
  userHistory?: string[]
): Promise<string[]> {
  const inferencePrompt = `
Analyze these explicit user preferences and infer additional implicit needs:

EXPLICIT PREFERENCES: ${explicitPreferences.join(', ')}
USER HISTORY: ${userHistory?.join(', ') || 'Not available'}

Based on these preferences, infer what other features or accommodations this user might need but hasn't explicitly stated.

For example:
- "wheelchair accessible" might imply need for: wide aisles, automatic doors, accessible parking
- "quiet" might imply: low sensory stimulation, minimal crowds, soft lighting
- "lgbtq friendly" might imply: inclusive staff training, gender-neutral facilities

Return a JSON array of inferred implicit needs:
["implicit_need1", "implicit_need2", "implicit_need3"]
`;

  try {
    const response = await optimizedOpenAIRequest(inferencePrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.2,
      maxTokens: 300,
    });

    return parseOpenAIResponse(response) || [];
  } catch (error) {
    console.error('Error inferring implicit needs:', error);
    return [];
  }
}

/**
 * Detect urgency level from user behavior and context
 */
export async function detectUrgencyLevel(
  searchQuery: string,
  userContext: Partial<UserContext>
): Promise<'low' | 'medium' | 'high'> {
  const urgencyPrompt = `
Analyze this search query and context to determine urgency level:

SEARCH QUERY: "${searchQuery}"
CONTEXT: ${JSON.stringify(userContext)}

Urgency indicators:
- HIGH: Emergency words (help, now, urgent, crisis, asap), late hours, safety concerns
- MEDIUM: Time constraints (soon, today, tonight), specific needs
- LOW: General browsing, future planning, exploratory searches

Return urgency level as a single word: low, medium, or high
`;

  try {
    const response = await optimizedOpenAIRequest(urgencyPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.1,
      maxTokens: 50,
    });

    const urgency = response?.trim().toLowerCase();
    
    if (urgency === 'high' || urgency === 'medium' || urgency === 'low') {
      return urgency;
    }

    return 'medium';
  } catch (error) {
    console.error('Error detecting urgency:', error);
    return 'medium';
  }
}
