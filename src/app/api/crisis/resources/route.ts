/**
 * Crisis Resources API
 * GET /api/crisis/resources - Get crisis resources based on needs
 */

import { NextRequest, NextResponse } from 'next/server';
import { CrisisSupport } from '@/lib/crisis/CrisisSupport';
import type { CrisisRequest } from '@/lib/crisis/CrisisSupport';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const urgency = (searchParams.get('urgency') || 'moderate') as CrisisRequest['urgency'];
    const country = searchParams.get('country') || 'US';
    const language = searchParams.get('language') || 'English';
    const preferredContactMethod = searchParams.get('contactMethod') as CrisisRequest['preferredContactMethod'];
    const concernsParam = searchParams.get('concerns');
    const concerns = concernsParam ? concernsParam.split(',') : undefined;

    // Parse location if provided
    let location;
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');
    if (lat && lon) {
      location = {
        latitude: parseFloat(lat),
        longitude: parseFloat(lon),
      };
    }

    // Build crisis request
    const crisisRequest: CrisisRequest = {
      urgency,
      concerns,
      location,
      country,
      language,
      preferredContactMethod,
    };

    // Get resources
    const resources = await CrisisSupport.getCrisisResources(crisisRequest);

    // Get emergency numbers
    const emergencyNumbers = CrisisSupport.getEmergencyNumbers(country);

    // Get nearby crisis centers if location provided
    let nearbyCenters = [];
    if (location) {
      nearbyCenters = await CrisisSupport.findNearestCrisisCenters(
        location.latitude,
        location.longitude
      );
    }

    // Get coping strategies and safety plan
    const copingStrategies = CrisisSupport.getCopingStrategies();
    const safetyPlan = CrisisSupport.getSafetyPlanResources();

    return NextResponse.json({
      success: true,
      urgency,
      resources,
      emergencyNumbers,
      nearbyCenters,
      copingStrategies,
      safetyPlan,
      message:
        urgency === 'immediate'
          ? 'If you are in immediate danger, please call 911 or your local emergency number'
          : 'Help is available 24/7',
    });
  } catch (error) {
    console.error('Crisis resources API error:', error);
    
    // Even in case of error, return critical resources
    return NextResponse.json(
      {
        success: false,
        error: 'Error fetching resources',
        emergencyNumber: '988',
        message: 'Call 988 for immediate crisis support (US)',
      },
      { status: 500 }
    );
  }
}
