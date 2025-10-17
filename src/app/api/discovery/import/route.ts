/**
 * Business Discovery API - Batch Import
 * 
 * POST /api/discovery/import
 * Import multiple businesses by name + address with progress tracking
 */

import { NextRequest, NextResponse } from 'next/server';
import { businessDiscoveryEngine } from '@/lib/discovery/BusinessDiscoveryEngine';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutes for batch processing

interface ImportRequest {
  name: string;
  address: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businesses, location } = body as { businesses: ImportRequest[]; location: 'pune' | 'mumbai' };

    // Validation
    if (!Array.isArray(businesses) || businesses.length === 0) {
      return NextResponse.json(
        { error: 'businesses array is required and must not be empty' },
        { status: 400 }
      );
    }

    if (!location || !['pune', 'mumbai'].includes(location)) {
      return NextResponse.json(
        { error: 'location must be either "pune" or "mumbai"' },
        { status: 400 }
      );
    }

    if (businesses.length > 50) {
      return NextResponse.json(
        { error: 'Maximum 50 businesses per batch' },
        { status: 400 }
      );
    }

    // Validate each business
    for (const biz of businesses) {
      if (!biz.name || !biz.address) {
        return NextResponse.json(
          { 
            error: 'Each business must have name and address',
            invalidBusiness: biz
          },
          { status: 400 }
        );
      }
    }

    console.log(`Starting batch import of ${businesses.length} businesses in ${location}`);

    const results: any[] = [];

    // Process batch with progress tracking
    const enrichedBusinesses = await businessDiscoveryEngine.batchImport(
      businesses,
      location,
      (current, total, name) => {
        console.log(`Processed ${current}/${total}: ${name}`);
      }
    );

    // Format results
    for (const enrichedBusiness of enrichedBusinesses) {
      results.push({
        name: enrichedBusiness.databaseFormat.name,
        placeId: enrichedBusiness.googleData.place_id,
        dataQuality: enrichedBusiness.metadata.dataQuality,
        confidenceScore: enrichedBusiness.metadata.confidenceScore,
      });
    }

    return NextResponse.json({
      success: true,
      total: businesses.length,
      successful: results.length,
      failed: businesses.length - results.length,
      results,
    });
  } catch (error) {
    console.error('Batch import error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to import businesses',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
