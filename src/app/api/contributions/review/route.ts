/**
 * User Contribution API - Submit Review
 * 
 * POST /api/contributions/review
 * Allow users to submit safety-focused reviews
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
      rating,
      reviewText,
      language = 'en',
      safetyAspects,
      wouldRecommend,
      visitDate,
    } = body;

    // Validation
    if (!userId || !businessId || !rating || !reviewText || !safetyAspects) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['userId', 'businessId', 'rating', 'reviewText', 'safetyAspects'],
        },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    if (!['en', 'mr', 'hi'].includes(language)) {
      return NextResponse.json(
        { error: 'language must be: en, mr, or hi' },
        { status: 400 }
      );
    }

    console.log(`Review submitted: ${rating}/5 for business ${businessId}`);

    // Submit review
    const review = await userContributionService.submitReview(
      userId,
      userRole,
      businessId,
      {
        rating,
        reviewText,
        language,
        safetyAspects,
        wouldRecommend: wouldRecommend ?? true,
        visitDate: visitDate ? new Date(visitDate) : new Date(),
      }
    );

    return NextResponse.json({
      success: true,
      review: {
        id: review.id,
        rating: review.rating,
        language: review.language,
        safetyAspects: review.safetyAspects,
        status: review.status,
        timestamp: review.timestamp,
      },
      message: 'Review submitted successfully',
    });
  } catch (error) {
    console.error('Review submission error:', error);
    return NextResponse.json(
      {
        error: 'Failed to submit review',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
