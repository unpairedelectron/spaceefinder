/**
 * User Contribution API - Get Consensus
 * 
 * POST /api/contributions/consensus
 * Calculate consensus for a business feature
 */

import { NextRequest, NextResponse } from 'next/server';
import { userContributionService, type FeatureVerification } from '@/lib/verification/UserContributionService';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businessId, feature } = body;

    if (!businessId || !feature) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['businessId', 'feature'],
        },
        { status: 400 }
      );
    }

    console.log(`Calculating consensus for ${feature} at business ${businessId}`);

    // In production: Fetch verifications from database
    // Mock data for demonstration
    const mockVerifications: FeatureVerification[] = [
      {
        id: 'v1',
        userId: 'user1',
        userRole: 'local_expert',
        businessId,
        businessName: 'Mock Business',
        contributionType: 'feature_verification',
        timestamp: new Date(),
        status: 'verified',
        weight: 3,
        feature,
        confirmation: 'confirmed',
        confidence: 0.9,
      },
      {
        id: 'v2',
        userId: 'user2',
        userRole: 'user',
        businessId,
        businessName: 'Mock Business',
        contributionType: 'feature_verification',
        timestamp: new Date(),
        status: 'verified',
        weight: 1,
        feature,
        confirmation: 'confirmed',
        confidence: 0.7,
      },
      {
        id: 'v3',
        userId: 'user3',
        userRole: 'user',
        businessId,
        businessName: 'Mock Business',
        contributionType: 'feature_verification',
        timestamp: new Date(),
        status: 'verified',
        weight: 1,
        feature,
        confirmation: 'denied',
        confidence: 0.6,
      },
    ];

    // Calculate consensus
    const consensus = userContributionService.calculateConsensus(mockVerifications);

    return NextResponse.json({
      success: true,
      businessId,
      feature,
      consensus: {
        finalStatus: consensus.finalStatus,
        confidence: consensus.confidence,
        totalVotes: consensus.totalVotes,
        breakdown: {
          confirmed: consensus.confirmedVotes,
          denied: consensus.deniedVotes,
          unsure: consensus.unsureVotes,
        },
        weightedScore: consensus.weightedScore,
        lastUpdated: consensus.lastUpdated,
      },
      message: `Consensus: ${consensus.finalStatus} (${(consensus.confidence * 100).toFixed(0)}% confidence)`,
    });
  } catch (error) {
    console.error('Consensus calculation error:', error);
    return NextResponse.json(
      {
        error: 'Failed to calculate consensus',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
