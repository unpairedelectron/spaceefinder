/**
 * User Contribution API - Submit Feature Verification
 * 
 * POST /api/contributions/verify-feature
 * Allow users to confirm/deny AI-detected features
 */

import { NextRequest, NextResponse } from 'next/server';
import { userContributionService } from '@/lib/verification/UserContributionService';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      userRole = 'user',
      businessId,
      feature,
      confirmation,
      evidence,
      photos,
    } = body;

    // Validation
    if (!userId || !businessId || !feature || !confirmation) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['userId', 'businessId', 'feature', 'confirmation'],
        },
        { status: 400 }
      );
    }

    if (!['confirmed', 'denied', 'unsure'].includes(confirmation)) {
      return NextResponse.json(
        { error: 'confirmation must be: confirmed, denied, or unsure' },
        { status: 400 }
      );
    }

    console.log(`Feature verification: ${feature} = ${confirmation} by user ${userId}`);

    // Submit verification
    const verification = await userContributionService.submitFeatureVerification(
      userId,
      userRole,
      businessId,
      feature,
      confirmation,
      evidence,
      photos
    );

    return NextResponse.json({
      success: true,
      verification: {
        id: verification.id,
        feature: verification.feature,
        confirmation: verification.confirmation,
        confidence: verification.confidence,
        status: verification.status,
        timestamp: verification.timestamp,
      },
      message: 'Feature verification submitted successfully',
    });
  } catch (error) {
    console.error('Feature verification error:', error);
    return NextResponse.json(
      {
        error: 'Failed to submit feature verification',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
