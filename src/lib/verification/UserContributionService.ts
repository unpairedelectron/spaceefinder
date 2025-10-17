/**
 * User Contribution Service
 * 
 * Manages user-contributed verifications, reviews, and feature confirmations
 * Implements consensus-based verification and local expert program
 */

export type VerificationStatus = 'pending' | 'verified' | 'disputed' | 'rejected';
export type UserRole = 'user' | 'local_expert' | 'moderator' | 'admin';
export type FeatureConfirmation = 'confirmed' | 'denied' | 'unsure';

export interface UserContribution {
  id: string;
  userId: string;
  userRole: UserRole;
  businessId: string;
  businessName: string;
  contributionType: 'feature_verification' | 'review' | 'photo' | 'correction';
  timestamp: Date;
  status: VerificationStatus;
  weight: number; // 1-5 based on user role and reputation
}

export interface FeatureVerification extends UserContribution {
  contributionType: 'feature_verification';
  feature: string; // e.g., "wheelchairAccess", "lgbtqFriendly"
  confirmation: FeatureConfirmation;
  confidence: number; // 0-1
  evidence?: string; // Optional explanation
  photos?: string[]; // Photo evidence URLs
}

export interface UserReview extends UserContribution {
  contributionType: 'review';
  rating: number; // 1-5
  reviewText: string;
  language: 'en' | 'mr' | 'hi';
  safetyAspects: {
    physical: number; // 1-5
    sensory: number; // 1-5
    inclusion: number; // 1-5
    security: number; // 1-5
  };
  wouldRecommend: boolean;
  visitDate: Date;
}

export interface BusinessCorrection extends UserContribution {
  contributionType: 'correction';
  field: string; // e.g., "phone", "hours", "address"
  currentValue: string;
  proposedValue: string;
  reason: string;
}

export interface LocalExpert {
  userId: string;
  username: string;
  location: 'pune' | 'mumbai';
  expertise: string[]; // e.g., ["accessibility", "lgbtq_inclusion"]
  verifiedContributions: number;
  accuracyScore: number; // 0-100
  status: 'active' | 'inactive' | 'suspended';
  joinedDate: Date;
  badges: string[]; // e.g., ["accessibility_champion", "100_verifications"]
}

export interface ConsensusResult {
  feature: string;
  finalStatus: 'confirmed' | 'denied' | 'uncertain';
  confidence: number; // 0-1
  totalVotes: number;
  confirmedVotes: number;
  deniedVotes: number;
  unsureVotes: number;
  weightedScore: number; // Weighted by user role
  lastUpdated: Date;
}

export class UserContributionService {
  /**
   * Submit a feature verification
   */
  async submitFeatureVerification(
    userId: string,
    userRole: UserRole,
    businessId: string,
    feature: string,
    confirmation: FeatureConfirmation,
    evidence?: string,
    photos?: string[]
  ): Promise<FeatureVerification> {
    const weight = this.getUserWeight(userRole);
    const confidence = this.calculateConfidence(confirmation, evidence, photos);

    const verification: FeatureVerification = {
      id: `fv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userRole,
      businessId,
      businessName: '', // Would be populated from database
      contributionType: 'feature_verification',
      timestamp: new Date(),
      status: userRole === 'local_expert' ? 'verified' : 'pending',
      weight,
      feature,
      confirmation,
      confidence,
      evidence,
      photos,
    };

    console.log(`Feature verification submitted: ${feature} = ${confirmation}`);
    // In production: Save to database
    return verification;
  }

  /**
   * Submit a user review with safety ratings
   */
  async submitReview(
    userId: string,
    userRole: UserRole,
    businessId: string,
    reviewData: {
      rating: number;
      reviewText: string;
      language: 'en' | 'mr' | 'hi';
      safetyAspects: {
        physical: number;
        sensory: number;
        inclusion: number;
        security: number;
      };
      wouldRecommend: boolean;
      visitDate: Date;
    }
  ): Promise<UserReview> {
    const weight = this.getUserWeight(userRole);

    const review: UserReview = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userRole,
      businessId,
      businessName: '',
      contributionType: 'review',
      timestamp: new Date(),
      status: 'verified',
      weight,
      ...reviewData,
    };

    console.log(`Review submitted: ${reviewData.rating}/5 stars`);
    // In production: Save to database, trigger AI re-analysis
    return review;
  }

  /**
   * Submit a business information correction
   */
  async submitCorrection(
    userId: string,
    userRole: UserRole,
    businessId: string,
    field: string,
    currentValue: string,
    proposedValue: string,
    reason: string
  ): Promise<BusinessCorrection> {
    const weight = this.getUserWeight(userRole);

    const correction: BusinessCorrection = {
      id: `cor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userRole,
      businessId,
      businessName: '',
      contributionType: 'correction',
      timestamp: new Date(),
      status: 'pending',
      weight,
      field,
      currentValue,
      proposedValue,
      reason,
    };

    console.log(`Correction submitted: ${field} → ${proposedValue}`);
    // In production: Save to database, notify moderators
    return correction;
  }

  /**
   * Calculate consensus for a feature based on all verifications
   */
  calculateConsensus(verifications: FeatureVerification[]): ConsensusResult {
    if (verifications.length === 0) {
      return {
        feature: '',
        finalStatus: 'uncertain',
        confidence: 0,
        totalVotes: 0,
        confirmedVotes: 0,
        deniedVotes: 0,
        unsureVotes: 0,
        weightedScore: 0,
        lastUpdated: new Date(),
      };
    }

    const feature = verifications[0].feature;
    let confirmedVotes = 0;
    let deniedVotes = 0;
    let unsureVotes = 0;
    let weightedScore = 0;
    let totalWeight = 0;

    // Count votes and calculate weighted score
    for (const v of verifications) {
      if (v.confirmation === 'confirmed') {
        confirmedVotes++;
        weightedScore += v.weight;
      } else if (v.confirmation === 'denied') {
        deniedVotes++;
        weightedScore -= v.weight;
      } else {
        unsureVotes++;
      }
      totalWeight += v.weight;
    }

    // Normalize weighted score to 0-1
    const normalizedScore = totalWeight > 0 ? (weightedScore + totalWeight) / (2 * totalWeight) : 0.5;

    // Determine final status based on consensus
    let finalStatus: 'confirmed' | 'denied' | 'uncertain';
    let confidence: number;

    if (confirmedVotes >= deniedVotes * 2 && confirmedVotes >= 3) {
      // Strong confirmation: at least 3 confirmations and 2:1 ratio
      finalStatus = 'confirmed';
      confidence = Math.min(0.95, normalizedScore);
    } else if (deniedVotes >= confirmedVotes * 2 && deniedVotes >= 3) {
      // Strong denial: at least 3 denials and 2:1 ratio
      finalStatus = 'denied';
      confidence = Math.min(0.95, 1 - normalizedScore);
    } else if (verifications.length >= 5) {
      // Enough votes but no clear consensus
      finalStatus = confirmedVotes > deniedVotes ? 'confirmed' : 'denied';
      confidence = 0.6;
    } else {
      // Not enough data
      finalStatus = 'uncertain';
      confidence = 0.3;
    }

    return {
      feature,
      finalStatus,
      confidence,
      totalVotes: verifications.length,
      confirmedVotes,
      deniedVotes,
      unsureVotes,
      weightedScore: normalizedScore,
      lastUpdated: new Date(),
    };
  }

  /**
   * Apply for local expert status
   */
  async applyForLocalExpert(
    userId: string,
    username: string,
    location: 'pune' | 'mumbai',
    expertise: string[],
    application: {
      experience: string;
      motivation: string;
      references?: string[];
    }
  ): Promise<{ status: 'pending'; applicationId: string }> {
    const applicationId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    console.log(`Local expert application: ${username} for ${location}`);
    console.log(`Expertise: ${expertise.join(', ')}`);

    // In production: Save application, notify admin for review
    return {
      status: 'pending',
      applicationId,
    };
  }

  /**
   * Get local expert profile
   */
  async getLocalExpert(userId: string): Promise<LocalExpert | null> {
    // In production: Fetch from database
    // Mock data for demonstration
    const mockExpert: LocalExpert = {
      userId,
      username: 'AccessibilityChampion',
      location: 'pune',
      expertise: ['accessibility', 'wheelchair_access'],
      verifiedContributions: 127,
      accuracyScore: 94,
      status: 'active',
      joinedDate: new Date('2024-01-15'),
      badges: ['accessibility_champion', '100_verifications', 'trusted_reviewer'],
    };

    return mockExpert;
  }

  /**
   * Get user's contribution statistics
   */
  async getUserStats(userId: string): Promise<{
    totalContributions: number;
    verifiedContributions: number;
    pendingContributions: number;
    accuracyScore: number;
    badges: string[];
    rank: string;
  }> {
    // In production: Calculate from database
    // Mock data for demonstration
    return {
      totalContributions: 45,
      verifiedContributions: 38,
      pendingContributions: 7,
      accuracyScore: 87,
      badges: ['first_contribution', '10_reviews', 'photo_contributor'],
      rank: 'Contributor',
    };
  }

  /**
   * Award badges based on contributions
   */
  awardBadges(stats: {
    verifiedContributions: number;
    accuracyScore: number;
    photoContributions: number;
    reviewCount: number;
  }): string[] {
    const badges: string[] = [];

    // Contribution milestones
    if (stats.verifiedContributions >= 1) badges.push('first_contribution');
    if (stats.verifiedContributions >= 10) badges.push('10_contributions');
    if (stats.verifiedContributions >= 50) badges.push('50_contributions');
    if (stats.verifiedContributions >= 100) badges.push('100_contributions');
    if (stats.verifiedContributions >= 500) badges.push('champion_contributor');

    // Review milestones
    if (stats.reviewCount >= 5) badges.push('5_reviews');
    if (stats.reviewCount >= 25) badges.push('25_reviews');
    if (stats.reviewCount >= 100) badges.push('100_reviews');

    // Photo contributions
    if (stats.photoContributions >= 10) badges.push('photo_contributor');
    if (stats.photoContributions >= 50) badges.push('photo_champion');

    // Accuracy-based
    if (stats.accuracyScore >= 90 && stats.verifiedContributions >= 20) {
      badges.push('trusted_reviewer');
    }
    if (stats.accuracyScore >= 95 && stats.verifiedContributions >= 50) {
      badges.push('expert_reviewer');
    }

    return badges;
  }

  /**
   * Get user weight based on role and reputation
   */
  private getUserWeight(userRole: UserRole): number {
    const weights: Record<UserRole, number> = {
      user: 1,
      local_expert: 3,
      moderator: 4,
      admin: 5,
    };
    return weights[userRole] || 1;
  }

  /**
   * Calculate confidence based on evidence quality
   */
  private calculateConfidence(
    confirmation: FeatureConfirmation,
    evidence?: string,
    photos?: string[]
  ): number {
    let confidence = 0.5;

    // Base confidence from confirmation type
    if (confirmation === 'confirmed') confidence = 0.7;
    else if (confirmation === 'denied') confidence = 0.7;
    else confidence = 0.3; // unsure

    // Boost for evidence
    if (evidence && evidence.length > 20) {
      confidence += 0.1;
    }

    // Boost for photos
    if (photos && photos.length > 0) {
      confidence += 0.15 * Math.min(photos.length, 3);
    }

    return Math.min(1, confidence);
  }
}

export const userContributionService = new UserContributionService();
