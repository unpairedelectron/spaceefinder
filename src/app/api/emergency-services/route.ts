import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Always fetch fresh data for emergency services

interface EmergencyService {
  name: string;
  type: 'hospital' | 'crisis_center' | 'police' | 'mental_health';
  phone?: string;
  address: string;
  distance?: number;
  isOpen24Hours: boolean;
  lat?: number;
  lng?: number;
}

/**
 * GET /api/emergency-services
 * Fetches nearby emergency services based on user's location
 * Query params: lat, lng
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Location coordinates required' },
        { status: 400 }
      );
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: 'Invalid coordinates' },
        { status: 400 }
      );
    }

    // In production, you would call Google Places API here
    // For now, return national resources with mock local data
    const services: EmergencyService[] = await fetchEmergencyServices(
      latitude,
      longitude
    );

    return NextResponse.json(
      {
        services,
        location: { lat: latitude, lng: longitude },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600', // Cache for 5 minutes
        },
      }
    );
  } catch (error) {
    console.error('Error fetching emergency services:', error);
    
    // Return national fallback resources on error
    return NextResponse.json(
      {
        services: getNationalFallbackServices(),
        error: 'Could not fetch local services, showing national resources',
      },
      { status: 200 } // Return 200 with fallback data
    );
  }
}

/**
 * Fetch emergency services from Google Places API or database
 */
async function fetchEmergencyServices(
  lat: number,
  lng: number
): Promise<EmergencyService[]> {
  const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

  // If no API key, return national resources
  if (!GOOGLE_MAPS_API_KEY) {
    console.warn('Google Maps API key not configured, returning national resources');
    return getNationalFallbackServices();
  }

  try {
    // Search for nearby hospitals and crisis centers using Google Places API
    const placesUrl = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
    placesUrl.searchParams.append('location', `${lat},${lng}`);
    placesUrl.searchParams.append('radius', '10000'); // 10km radius
    placesUrl.searchParams.append('type', 'hospital');
    placesUrl.searchParams.append('key', GOOGLE_MAPS_API_KEY);

    const response = await fetch(placesUrl.toString());
    
    if (!response.ok) {
      throw new Error('Google Places API request failed');
    }

    const data = await response.json();

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      console.error('Google Places API error:', data.status);
      return getNationalFallbackServices();
    }

    const services: EmergencyService[] = [];

    // Add nearby hospitals
    if (data.results && data.results.length > 0) {
      data.results.slice(0, 3).forEach((place: any) => {
        const distance = calculateDistance(
          lat,
          lng,
          place.geometry.location.lat,
          place.geometry.location.lng
        );

        services.push({
          name: place.name,
          type: 'hospital',
          address: place.vicinity || place.formatted_address || 'Address not available',
          distance: distance,
          isOpen24Hours: place.opening_hours?.open_now ?? true,
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng,
        });
      });
    }

    // Always include national crisis resources at the top
    const nationalResources = getNationalFallbackServices();
    return [...nationalResources, ...services];

  } catch (error) {
    console.error('Error calling Google Places API:', error);
    return getNationalFallbackServices();
  }
}

/**
 * Calculate distance between two coordinates in miles
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * National fallback resources when location is unavailable or API fails
 */
function getNationalFallbackServices(): EmergencyService[] {
  return [
    {
      name: '988 Suicide & Crisis Lifeline',
      type: 'crisis_center',
      phone: '988',
      address: 'National Hotline - Call or Text 24/7',
      isOpen24Hours: true,
    },
    {
      name: 'Crisis Text Line',
      type: 'crisis_center',
      phone: '741741',
      address: 'Text HOME to 741741',
      isOpen24Hours: true,
    },
    {
      name: 'The Trevor Project (LGBTQ+ Youth)',
      type: 'crisis_center',
      phone: '1-866-488-7386',
      address: 'Call or Text START to 678-678',
      isOpen24Hours: true,
    },
    {
      name: 'Veterans Crisis Line',
      type: 'crisis_center',
      phone: '988',
      address: 'Press 1 for Veterans Support',
      isOpen24Hours: true,
    },
    {
      name: 'SAMHSA National Helpline',
      type: 'mental_health',
      phone: '1-800-662-4357',
      address: 'Treatment Referral & Information',
      isOpen24Hours: true,
    },
    {
      name: 'Emergency Services',
      type: 'hospital',
      phone: '911',
      address: 'Immediate Medical Emergency',
      isOpen24Hours: true,
    },
  ];
}
