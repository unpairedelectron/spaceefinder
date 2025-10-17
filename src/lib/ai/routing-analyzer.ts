import { optimizedOpenAIRequest, parseOpenAIResponse } from './openai-config';

export interface AccessibilityRoute {
  routeIndex: number;
  distance: string;
  duration: string;
  accessibilityScore: number;
  wheelchairFriendly: boolean;
  visuallyAccessible: boolean;
  sensoryFriendly: boolean;
  safetyScore: number;
  warnings: string[];
  positives: string[];
  restAreas: string[];
}

/**
 * Analyze routes for accessibility using AI
 */
export async function analyzeRouteAccessibility(
  routes: any[],
  accessibilityNeeds: string[]
): Promise<AccessibilityRoute[]> {
  const analysisPrompt = `
Analyze these walking routes for accessibility considerations:

ROUTES:
${JSON.stringify(routes.map((route, idx) => ({
  index: idx,
  distance: route.legs[0].distance.text,
  duration: route.legs[0].duration.text,
  steps: route.legs[0].steps.map((step: any) => ({
    instruction: step.html_instructions?.replace(/<[^>]*>/g, ''),
    distance: step.distance.text,
  })),
})), null, 2)}

ACCESSIBILITY NEEDS: ${accessibilityNeeds.join(', ')}

ANALYZE EACH ROUTE FOR:
1. Wheelchair accessibility:
   - Are there likely to be curb cuts?
   - Steep slopes or stairs mentioned?
   - Wide sidewalks implied?

2. Visual impairment support:
   - Clear crosswalks and traffic signals?
   - Well-defined paths?
   - Fewer complex intersections?

3. Sensory considerations:
   - Quieter routes (fewer busy streets)?
   - Less crowded areas?
   - Simpler navigation?

4. Safety factors:
   - Well-lit areas (based on street types)?
   - Lower traffic volume?
   - Populated areas?

5. Rest areas:
   - Benches or seating along route?
   - Parks or rest stops?

For each route, provide:
- Accessibility score (1-100)
- Wheelchair friendly (true/false)
- Visually accessible (true/false)
- Sensory friendly (true/false)
- Safety score (1-100)
- Specific warnings
- Positive features
- Potential rest areas

Respond in JSON format:
{
  "routes": [
    {
      "routeIndex": 0,
      "accessibilityScore": 85,
      "wheelchairFriendly": true,
      "visuallyAccessible": true,
      "sensoryFriendly": false,
      "safetyScore": 90,
      "warnings": ["warning1", "warning2"],
      "positives": ["positive1", "positive2"],
      "restAreas": ["rest area description"]
    }
  ]
}
`;

  try {
    const response = await optimizedOpenAIRequest(analysisPrompt, {
      model: 'gpt-4',
      temperature: 0.1,
      maxTokens: 2000,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result?.routes) {
      throw new Error('Invalid route analysis response');
    }

    return result.routes.map((routeAnalysis: any, idx: number) => ({
      ...routeAnalysis,
      distance: routes[idx].legs[0].distance.text,
      duration: routes[idx].legs[0].duration.text,
    }));
  } catch (error) {
    console.error('Error analyzing route accessibility:', error);
    
    // Fallback to basic analysis
    return routes.map((route, idx) => ({
      routeIndex: idx,
      distance: route.legs[0].distance.text,
      duration: route.legs[0].duration.text,
      accessibilityScore: 50,
      wheelchairFriendly: false,
      visuallyAccessible: false,
      sensoryFriendly: false,
      safetyScore: 50,
      warnings: ['Accessibility analysis unavailable'],
      positives: [],
      restAreas: [],
    }));
  }
}

/**
 * Predict optimal travel times using AI and context
 */
export async function predictOptimalTravelTimes(
  route: any,
  userContext: {
    currentTime: string;
    dayOfWeek: string;
    weather?: string;
    mobilityPreferences?: string[];
  }
): Promise<{
  now: {
    duration: string;
    confidence: number;
    factors: string[];
  };
  alternativeTimes: Array<{
    time: string;
    duration: string;
    reasoning: string;
  }>;
}> {
  const predictionPrompt = `
Predict optimal travel time for this route considering context:

ROUTE:
- Distance: ${route.legs[0].distance.text}
- Base Duration: ${route.legs[0].duration.text}
- Start: ${route.legs[0].start_address}
- End: ${route.legs[0].end_address}

CONTEXT:
- Current Time: ${userContext.currentTime}
- Day: ${userContext.dayOfWeek}
- Weather: ${userContext.weather || 'Unknown'}
- Mobility: ${userContext.mobilityPreferences?.join(', ') || 'Standard walking'}

CONSIDER:
- Time of day patterns (rush hour, lunch time, evening)
- Day of week trends (weekday vs weekend)
- Weather impact (rain, extreme temperatures)
- User's mobility preferences (slower pace, need for breaks)
- Local events or typical congestion

PREDICT:
1. Current travel time with confidence level
2. Factors affecting current time
3. 2-3 alternative departure times with better conditions

Respond in JSON format:
{
  "now": {
    "duration": "XX mins",
    "confidence": 0.85,
    "factors": ["factor1", "factor2"]
  },
  "alternativeTimes": [
    {
      "time": "3:30 PM",
      "duration": "XX mins",
      "reasoning": "explanation"
    }
  ]
}
`;

  try {
    const response = await optimizedOpenAIRequest(predictionPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.2,
      maxTokens: 800,
    });

    return parseOpenAIResponse(response) || getDefaultPrediction(route);
  } catch (error) {
    console.error('Error predicting travel times:', error);
    return getDefaultPrediction(route);
  }
}

function getDefaultPrediction(route: any) {
  return {
    now: {
      duration: route.legs[0].duration.text,
      confidence: 0.7,
      factors: ['Based on current conditions'],
    },
    alternativeTimes: [],
  };
}

/**
 * Generate turn-by-turn directions with accessibility annotations
 */
export async function generateAccessibleDirections(
  route: any,
  accessibilityNeeds: string[]
): Promise<Array<{
  instruction: string;
  distance: string;
  accessibilityNotes: string[];
  warnings: string[];
}>> {
  const steps = route.legs[0].steps;
  
  const directionsPrompt = `
Enhance these turn-by-turn directions with accessibility information:

STEPS:
${JSON.stringify(steps.map((step: any, idx: number) => ({
  index: idx,
  instruction: step.html_instructions?.replace(/<[^>]*>/g, ''),
  distance: step.distance.text,
  maneuver: step.maneuver,
})), null, 2)}

ACCESSIBILITY NEEDS: ${accessibilityNeeds.join(', ')}

For each step, add:
1. Accessibility notes (curb cuts, crosswalks, obstacles to watch for)
2. Warnings (potential difficulties, things to be aware of)
3. Alternative instructions if needed (e.g., "use ramp on right" for wheelchair users)

Respond in JSON format:
{
  "enhancedSteps": [
    {
      "stepIndex": 0,
      "accessibilityNotes": ["note1", "note2"],
      "warnings": ["warning1"]
    }
  ]
}
`;

  try {
    const response = await optimizedOpenAIRequest(directionsPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.1,
      maxTokens: 1500,
    });

    const result = parseOpenAIResponse(response);
    
    if (!result?.enhancedSteps) {
      throw new Error('Invalid directions response');
    }

    return steps.map((step: any, idx: number) => {
      const enhancement = result.enhancedSteps.find((e: any) => e.stepIndex === idx);
      return {
        instruction: step.html_instructions?.replace(/<[^>]*>/g, ''),
        distance: step.distance.text,
        accessibilityNotes: enhancement?.accessibilityNotes || [],
        warnings: enhancement?.warnings || [],
      };
    });
  } catch (error) {
    console.error('Error generating accessible directions:', error);
    
    // Return basic directions
    return steps.map((step: any) => ({
      instruction: step.html_instructions?.replace(/<[^>]*>/g, ''),
      distance: step.distance.text,
      accessibilityNotes: [],
      warnings: [],
    }));
  }
}

/**
 * Find safe routes considering time of day
 */
export async function findSafeRoute(
  routes: any[],
  timeOfDay: string,
  userPreferences: string[]
): Promise<{
  recommendedRoute: number;
  reasoning: string;
  safetyTips: string[];
}> {
  const safetyPrompt = `
Determine the safest route considering time of day:

ROUTES:
${JSON.stringify(routes.map((route, idx) => ({
  index: idx,
  distance: route.legs[0].distance.text,
  duration: route.legs[0].duration.text,
  streets: route.legs[0].steps.map((s: any) => 
    s.html_instructions?.replace(/<[^>]*>/g, '')
  ),
})), null, 2)}

TIME: ${timeOfDay}
USER PREFERENCES: ${userPreferences.join(', ')}

SAFETY CONSIDERATIONS:
- Well-lit streets (especially important at night)
- Populated areas (avoid isolated paths)
- Fewer turns/simpler navigation (easier to stay oriented)
- Main streets vs side streets
- Time of day (evening/night requires more careful route selection)

Recommend the safest route and provide:
- Route index
- Reasoning for recommendation
- 3-5 safety tips for this journey

Respond in JSON format:
{
  "recommendedRoute": 0,
  "reasoning": "explanation",
  "safetyTips": ["tip1", "tip2", "tip3"]
}
`;

  try {
    const response = await optimizedOpenAIRequest(safetyPrompt, {
      model: 'gpt-3.5-turbo',
      temperature: 0.1,
      maxTokens: 600,
    });

    return parseOpenAIResponse(response) || {
      recommendedRoute: 0,
      reasoning: 'Default recommendation',
      safetyTips: ['Stay aware of your surroundings', 'Use well-lit paths'],
    };
  } catch (error) {
    console.error('Error finding safe route:', error);
    return {
      recommendedRoute: 0,
      reasoning: 'Default recommendation',
      safetyTips: ['Stay aware of your surroundings', 'Use well-lit paths'],
    };
  }
}
