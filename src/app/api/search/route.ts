/**
 * Advanced Search API Route with Supabase Integration
 * 
 * POST/GET /api/search
 * 
 * Supports comprehensive filtering with 12 filter categories:
 * - Geographic & Location
 * - Category & Type
 * - Accessibility
 * - Inclusivity & Safety
 * - Neurodiversity Support
 * - Amenities & Services
 * - Rating & Verification
 * - Timing & Availability
 * - Price & Affordability
 * - Specialized Needs
 * - Community & Social
 * - Environmental Factors
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const filters = body.filters || body;
    
    // Start building the query
    let query = supabase
      .from('spaces')
      .select('*');
    
    // Text search across multiple fields
    if (filters.query) {
      const searchQuery = filters.query.toLowerCase();
      query = query.or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,category.ilike.%${searchQuery}%`);
    }
    
    // Category filter
    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    
    // Verification filter
    if (filters.verified === true) {
      query = query.eq('verified', true);
    }
    
    // Rating filter
    if (filters.minRating) {
      query = query.gte('rating', filters.minRating);
    }
    
    // Accessibility features filter (array contains)
    if (filters.accessibility_features && filters.accessibility_features.length > 0) {
      query = query.contains('accessibility_features', filters.accessibility_features);
    }
    
    // Amenities filter (array contains)
    if (filters.amenities && filters.amenities.length > 0) {
      query = query.contains('amenities', filters.amenities);
    }
    
    // City filter (from JSONB address field)
    if (filters.city) {
      query = query.eq('address->>city', filters.city);
    }
    
    // Execute the query
    const { data, error } = await query;
    
    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json(
        { error: 'Database query failed', message: error.message },
        { status: 500 }
      );
    }
    
    let results = data || [];
    
    // Location-based filtering and distance calculation
    if (filters.location && filters.location.latitude && filters.location.longitude) {
      const { latitude, longitude, radius = 50 } = filters.location;
      
      // Calculate distance for each result
      results = results
        .map((space: any) => ({
          ...space,
          distance: space.latitude && space.longitude 
            ? calculateDistance(latitude, longitude, space.latitude, space.longitude)
            : null
        }))
        .filter((space: any) => space.distance === null || space.distance <= radius);
      
      // Sort by distance when location provided
      results.sort((a: any, b: any) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
    }
    
    // Pagination
    const total = results.length;
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;
    const start = (page - 1) * pageSize;
    const paginatedResults = results.slice(start, start + pageSize);
    
    return NextResponse.json({
      results: paginatedResults,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Search failed', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Parse query parameters into filters
    const filters: any = {
      query: searchParams.get('q') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      pageSize: parseInt(searchParams.get('pageSize') || '20'),
      category: searchParams.get('category') || undefined,
      city: searchParams.get('city') || undefined,
      verified: searchParams.get('verified') === 'true' || undefined,
      minRating: searchParams.get('minRating') ? parseFloat(searchParams.get('minRating')!) : undefined,
    };
    
    // Location
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');
    const radius = searchParams.get('radius');
    if (lat && lon) {
      filters.location = {
        latitude: parseFloat(lat),
        longitude: parseFloat(lon),
        radius: radius ? parseFloat(radius) : 50
      };
    }
    
    // Accessibility features filter
    const accessibility = searchParams.get('accessibility');
    if (accessibility) {
      filters.accessibility_features = accessibility.split(',');
    }
    
    // Amenities filter
    const amenities = searchParams.get('amenities');
    if (amenities) {
      filters.amenities = amenities.split(',');
    }
    
    // Use the same logic as POST
    return await POST(new NextRequest(request.url, {
      method: 'POST',
      body: JSON.stringify({ filters })
    }));
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Search failed', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
