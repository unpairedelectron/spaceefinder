/**
 * Fast Business Discovery API - WITHOUT AI Analysis
 * 
 * POST /api/discovery/search-fast
 * Quick search using only Google Maps (no OpenAI)
 * Perfect for initial searches, cache warming, and fast results
 */

import { NextRequest, NextResponse } from 'next/server';
import { BusinessCacheService } from '@/lib/cache/BusinessCacheService';
import { googleMapsService } from '@/lib/discovery/GoogleMapsService';

export const dynamic = 'force-dynamic';
export const maxDuration = 30; // Only Google Maps, no OpenAI

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, location, limit = 20 } = body;

    // Validation
    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required and must be a string' },
        { status: 400 }
      );
    }

    if (!location || !['pune', 'mumbai'].includes(location.toLowerCase())) {
      return NextResponse.json(
        { error: 'Location must be either "pune" or "mumbai"' },
        { status: 400 }
      );
    }

    console.log(`🔍 Fast search: "${query}" in ${location}`);

    // ========================================
    // STEP 1: Check cache first (INSTANT!)
    // ========================================
    console.log('⚡ Checking cache...');
    const cachedResults = await BusinessCacheService.searchCached({
      city: location.toLowerCase(),
      query: query,
    });

    if (cachedResults.length > 0) {
      console.log(`✓ Cache HIT! Found ${cachedResults.length} cached businesses (instant)`);
      return NextResponse.json({
        success: true,
        query,
        location: location.toLowerCase(),
        total: cachedResults.length,
        cached: true,
        cacheAge: Math.floor((Date.now() - cachedResults[0].lastUpdated.getTime()) / (1000 * 60 * 60)),
        businesses: cachedResults.map(b => ({
          placeId: b.placeId,
          name: b.name,
          address: b.address,
          city: b.city,
          location: { lat: b.latitude, lng: b.longitude },
          phone: b.phone,
          website: b.website,
          rating: b.rating,
          userRatingsTotal: b.totalReviews,
          priceLevel: b.priceLevel,
          openNow: b.openNow,
          openingHours: b.openingHours,
          photos: b.photos,
          safetyScore: b.safetyScore,
          wheelchairAccessible: b.wheelchairAccessible,
          lgbtqFriendly: b.lgbtqFriendly,
          sensoryFriendly: b.sensoryFriendly,
          quietSpaceAvailable: b.quietSpaceAvailable,
          accessibilityFeatures: b.accessibilityFeatures,
        })),
      });
    }

    console.log('✗ Cache MISS - fetching from Google Maps only (no AI)...');

    // ========================================
    // STEP 2: Fetch from Google Maps (FAST - no AI!)
    // ========================================
    const startTime = Date.now();
    
    const businesses = await googleMapsService.searchBusinesses({
      query,
      location: location.toLowerCase(),
    });

    console.log(`✓ Found ${businesses.length} businesses from Google Maps`);

    // Get detailed info for each business (still no AI)
    const detailedBusinesses = [];
    for (let i = 0; i < Math.min(limit, businesses.length); i++) {
      const business = businesses[i];
      try {
        const details = await googleMapsService.getPlaceDetails(business.place_id);
        
        // Basic scoring without AI (based on Google data only)
        const hasWheelchairAccess = details.wheelchair_accessible_entrance === true;
        const hasGoodRating = (details.rating || 0) >= 4.0;
        const hasReviews = (details.user_ratings_total || 0) >= 10;
        
        // Simple safety score based on Google data
        let safetyScore = 50; // Base score
        if (hasGoodRating) safetyScore += 20;
        if (hasReviews) safetyScore += 15;
        if (hasWheelchairAccess) safetyScore += 15;
        
        detailedBusinesses.push({
          placeId: details.place_id,
          name: details.name,
          address: details.formatted_address,
          city: location.toLowerCase(),
          location: {
            lat: details.geometry.location.lat,
            lng: details.geometry.location.lng,
          },
          phone: details.formatted_phone_number,
          website: details.website,
          rating: details.rating || 0,
          userRatingsTotal: details.user_ratings_total || 0,
          priceLevel: details.price_level,
          openNow: details.opening_hours?.open_now,
          openingHours: details.opening_hours?.weekday_text?.reduce((acc, day) => {
            const [dayName, hours] = day.split(': ');
            acc[dayName.toLowerCase()] = hours;
            return acc;
          }, {} as Record<string, string>),
          photos: details.photos?.slice(0, 5).map(p => 
            googleMapsService.getPhotoUrl(p.photo_reference)
          ) || [],
          category: details.types?.[0] || 'general',
          // Basic accessibility detection from Google
          safetyScore,
          wheelchairAccessible: hasWheelchairAccess,
          lgbtqFriendly: false, // Can't determine without AI
          sensoryFriendly: false, // Can't determine without AI
          quietSpaceAvailable: false, // Can't determine without AI
          accessibilityFeatures: hasWheelchairAccess ? ['Wheelchair Accessible Entrance'] : [],
        });
      } catch (error) {
        console.error(`Error getting details for ${business.name}:`, error);
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✓ Retrieved ${detailedBusinesses.length} businesses in ${duration}s (no AI)`);

    // ========================================
    // STEP 3: Cache results for next time
    // ========================================
    console.log('💾 Caching results...');
    await Promise.all(
      detailedBusinesses.map(b => 
        BusinessCacheService.cacheBusiness(b)
      )
    );
    console.log('✓ Cache updated!');

    return NextResponse.json({
      success: true,
      query,
      location: location.toLowerCase(),
      total: detailedBusinesses.length,
      cached: false,
      processingTime: duration,
      aiAnalyzed: false, // Flag that these don't have AI analysis
      businesses: detailedBusinesses,
    });

  } catch (error) {
    console.error('Fast search error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to search businesses',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
