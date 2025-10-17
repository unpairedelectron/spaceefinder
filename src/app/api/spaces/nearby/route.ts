import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Haversine formula to calculate distance between two coordinates
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Get query parameters
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const city = searchParams.get('city') || '';
    const maxDistance = parseFloat(searchParams.get('maxDistance') || '50'); // Default 50km
    const category = searchParams.get('category') || '';
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Validate required parameters
    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Latitude and longitude are required' },
        { status: 400 }
      );
    }

    // Build query
    let query = supabase
      .from('spaces')
      .select(`
        id,
        name,
        description,
        category,
        address,
        latitude,
        longitude,
        accessibility_features,
        amenities,
        rating,
        review_count,
        verified,
        images,
        created_at
      `);

    // Filter by city if provided
    if (city) {
      query = query.ilike('address->>city', city);
    }

    // Filter by category if provided
    if (category) {
      query = query.eq('category', category);
    }

    // Filter by minimum rating if provided
    if (minRating > 0) {
      query = query.gte('rating', minRating);
    }

    // Execute query
    const { data: spaces, error } = await query.limit(limit);

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch spaces' },
        { status: 500 }
      );
    }

    if (!spaces || spaces.length === 0) {
      return NextResponse.json({
        spaces: [],
        totalCount: 0,
        userLocation: { lat, lng, city },
      });
    }

    // Calculate distance for each space and filter by maxDistance
    const spacesWithDistance = spaces
      .map((space) => {
        const spaceLat = space.latitude || 0;
        const spaceLng = space.longitude || 0;

        // Skip spaces without coordinates
        if (spaceLat === 0 || spaceLng === 0) {
          return null;
        }

        const distance = calculateDistance(lat, lng, spaceLat, spaceLng);

        // Filter by maxDistance
        if (distance > maxDistance) {
          return null;
        }

        return {
          ...space,
          distance,
          distanceText: formatDistance(distance),
        };
      })
      .filter((space) => space !== null)
      .sort((a, b) => (a?.distance || 0) - (b?.distance || 0)); // Sort by distance

    return NextResponse.json({
      spaces: spacesWithDistance,
      totalCount: spacesWithDistance.length,
      userLocation: {
        lat,
        lng,
        city,
      },
      filters: {
        maxDistance,
        category,
        minRating,
      },
    });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to format distance for display
function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  }
  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km away`;
  }
  return `${Math.round(distanceKm)}km away`;
}
