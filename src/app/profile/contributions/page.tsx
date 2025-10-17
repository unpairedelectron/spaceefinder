'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { blurDataURLs } from '@/lib/image-blur';
import { 
  ArrowLeft, 
  Edit2, 
  Trash2, 
  Heart, 
  Star, 
  MapPin, 
  CheckCircle, 
  Camera,
  TrendingUp,
  Award,
  Target,
  Users,
  Sparkles,
  Shield,
  Accessibility,
  Eye,
  Lock,
  Globe,
  Plus,
  MoreHorizontal
} from 'lucide-react';
import { SafeSpace, SpaceReview, SpacePhoto } from '@/types/safeSpace';
import { SpaceCard } from '@/components/spaces/SpaceCard';

// Mock user data
const MOCK_USER = {
  id: 'user-001',
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  avatar: '/images/default-avatar.jpg',
  memberSince: '2023-06-15',
  stats: {
    reviewsWritten: 24,
    helpfulVotes: 187,
    featuresConfirmed: 156,
    spacesVisited: 38,
    photoUploads: 42,
    checklistsCreated: 5,
    contributorLevel: 4,
    pointsToNextLevel: 380,
    totalPointsCurrentLevel: 2500,
    pointsForNextLevel: 5000,
  },
  achievements: [
    {
      id: 'accessibility-advocate',
      name: 'Accessibility Advocate',
      description: 'Confirmed 50+ accessibility features',
      icon: 'accessibility',
      earnedDate: '2024-01-15',
      rarity: 'rare',
    },
    {
      id: 'detailed-reviewer',
      name: 'Detailed Reviewer',
      description: 'Wrote 20+ comprehensive reviews',
      icon: 'star',
      earnedDate: '2024-02-03',
      rarity: 'uncommon',
    },
    {
      id: 'photo-contributor',
      name: 'Photo Contributor',
      description: 'Uploaded 25+ helpful photos',
      icon: 'camera',
      earnedDate: '2024-02-18',
      rarity: 'common',
    },
    {
      id: 'community-helper',
      name: 'Community Helper',
      description: 'Received 100+ helpful votes',
      icon: 'users',
      earnedDate: '2024-03-05',
      rarity: 'rare',
    },
    {
      id: 'space-explorer',
      name: 'Space Explorer',
      description: 'Visited 30+ unique spaces',
      icon: 'mapPin',
      earnedDate: '2024-03-12',
      rarity: 'uncommon',
    },
    {
      id: 'feature-confirmer',
      name: 'Feature Confirmer',
      description: 'Confirmed 100+ features across all spaces',
      icon: 'checkCircle',
      earnedDate: '2024-03-20',
      rarity: 'rare',
    },
  ],
};

// Mock user reviews
const MOCK_USER_REVIEWS: Array<{
  id: string;
  spaceId: string;
  spaceName: string;
  spacePhoto: string;
  userId: string;
  userName: string;
  isAnonymous: boolean;
  overallRating: number;
  categoryRatings: {
    accessibility: number;
    staffBehavior: number;
    cleanliness: number;
    safetyFeeling: number;
    inclusivity: number;
    sensoryComfort: number;
  };
  title: string;
  content: string;
  photos: SpacePhoto[];
  visitDate: Date;
  visitWith: 'solo' | 'family' | 'friends' | 'date' | 'business';
  visitPurpose: 'meal' | 'work' | 'social' | 'quiet_time' | 'other';
  confirmedFeatures: {
    accessibility: string[];
    inclusion: string[];
    neurodiversity: string[];
    safety: string[];
  };
  helpfulCount: number;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
}> = [
  {
    id: 'review-001',
    userId: 'user-001',
    userName: 'Alex Johnson',
    isAnonymous: false,
    spaceId: 'space-001',
    spaceName: 'Café Harmony',
    spacePhoto: '/images/spaces/cafe-harmony-1.jpg',
    visitDate: new Date('2024-03-15'),
    visitWith: 'solo',
    visitPurpose: 'work',
    overallRating: 4.5,
    categoryRatings: {
      accessibility: 5.0,
      staffBehavior: 4.5,
      cleanliness: 4.0,
      safetyFeeling: 4.5,
      inclusivity: 5.0,
      sensoryComfort: 4.0,
    },
    title: 'Wonderful inclusive space with great accessibility',
    content: 'This café truly understands accessibility needs. The wide doorways, accessible restroom, and quiet corner seating make it perfect for people with various needs. Staff is incredibly welcoming and knowledgeable about accessibility features.',
    photos: [
      {
        id: 'photo-001',
        url: '/images/reviews/cafe-harmony-review-1.jpg',
        thumbnailUrl: '/images/reviews/cafe-harmony-review-1-thumb.jpg',
        uploadedBy: 'user-001',
        uploadedAt: new Date('2024-03-15'),
        verified: true,
        verificationCount: 12,
      },
    ],
    confirmedFeatures: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms'],
      inclusion: ['gender_neutral_facilities', 'cultural_diverse_staff'],
      neurodiversity: ['quiet_environment'],
      safety: ['well_lit'],
    },
    helpfulCount: 23,
    reportCount: 1,
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15'),
  },
  {
    id: 'review-002',
    userId: 'user-001',
    userName: 'Alex Johnson',
    isAnonymous: false,
    spaceId: 'space-002',
    spaceName: 'Central Library',
    spacePhoto: '/images/spaces/library-1.jpg',
    visitDate: new Date('2024-03-08'),
    visitWith: 'solo',
    visitPurpose: 'quiet_time',
    overallRating: 5.0,
    categoryRatings: {
      accessibility: 5.0,
      staffBehavior: 5.0,
      cleanliness: 5.0,
      safetyFeeling: 5.0,
      inclusivity: 5.0,
      sensoryComfort: 4.5,
    },
    title: 'Outstanding accessible library with sensory-friendly spaces',
    content: 'The Central Library has truly set the gold standard for accessibility and inclusion. Multiple accessible entrances, excellent lighting, various seating options, and a dedicated quiet study room. The staff is trained in accessibility assistance.',
    photos: [
      {
        id: 'photo-002',
        url: '/images/reviews/library-review-1.jpg',
        thumbnailUrl: '/images/reviews/library-review-1-thumb.jpg',
        uploadedBy: 'user-001',
        uploadedAt: new Date('2024-03-08'),
        verified: true,
        verificationCount: 18,
      },
      {
        id: 'photo-003',
        url: '/images/reviews/library-review-2.jpg',
        thumbnailUrl: '/images/reviews/library-review-2-thumb.jpg',
        uploadedBy: 'user-001',
        uploadedAt: new Date('2024-03-08'),
        verified: true,
        verificationCount: 15,
      },
    ],
    confirmedFeatures: {
      accessibility: ['wheelchair_ramp', 'elevator_access', 'accessible_restrooms', 'braille_signage'],
      inclusion: ['gender_neutral_facilities'],
      neurodiversity: ['quiet_environment', 'sensory_friendly'],
      safety: ['security_presence', 'well_lit', 'emergency_preparedness'],
    },
    helpfulCount: 45,
    reportCount: 0,
    createdAt: new Date('2024-03-08'),
    updatedAt: new Date('2024-03-08'),
  },
];

// Mock saved spaces
const MOCK_SAVED_SPACES: SafeSpace[] = [
  {
    id: 'space-001',
    name: 'Café Harmony',
    category: 'restaurant_cafe',
    description: 'A welcoming café focusing on accessibility and community.',
    photos: [
      {
        id: 'photo-s001',
        url: '/images/spaces/cafe-harmony-1.jpg',
        thumbnailUrl: '/images/spaces/cafe-harmony-1-thumb.jpg',
        uploadedBy: 'user-001',
        uploadedAt: new Date('2024-01-01'),
        verified: true,
        verificationCount: 25,
      },
    ],
    address: {
      street: '123 Main Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90012',
      coordinates: { lat: 34.0522, lng: -118.2437 },
    },
    phone: '(555) 123-4567',
    website: 'https://cafeharmony.com',
    hours: {
      monday: { open: '08:00', close: '20:00', closed: false },
      tuesday: { open: '08:00', close: '20:00', closed: false },
      wednesday: { open: '08:00', close: '20:00', closed: false },
      thursday: { open: '08:00', close: '20:00', closed: false },
      friday: { open: '08:00', close: '22:00', closed: false },
      saturday: { open: '09:00', close: '22:00', closed: false },
      sunday: { open: '00:00', close: '00:00', closed: true },
    },
    ratings: {
      overall: 4.5,
      totalReviews: 156,
      breakdown: {
        accessibility: 4.8,
        staffBehavior: 4.7,
        cleanliness: 4.3,
        safetyFeeling: 4.6,
        inclusivity: 4.9,
        sensoryComfort: 4.2,
      },
    },
    features: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms'],
      inclusion: ['lgbtq_friendly', 'cultural_diverse_staff', 'multilingual_support'],
      neurodiversity: ['quiet_environment', 'low_stimulation_areas', 'clear_navigation'],
      safety: ['well_lit', 'security_presence', 'emergency_preparedness'],
    },
    featureConfirmations: {},
    verification: {
      communityVerified: true,
      verifiedDate: new Date('2024-01-15'),
      ownerClaimed: true,
      certifications: ['ADA Compliant'],
    },
    priceRange: '$$',
    distance: 0.8,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-03-15'),
    submittedBy: 'user-001',
  },
];

// Mock checklists
const MOCK_CHECKLISTS = [
  {
    id: 'checklist-001',
    name: 'Accessible Coffee Spots',
    description: 'My favorite wheelchair-accessible cafés in LA',
    spaceIds: ['space-001', 'space-003', 'space-007'],
    isPublic: true,
    createdAt: '2024-02-10',
    updatedAt: '2024-03-15',
  },
  {
    id: 'checklist-002',
    name: 'Sensory-Friendly Places',
    description: 'Quiet spaces perfect for sensory sensitivities',
    spaceIds: ['space-002', 'space-005'],
    isPublic: true,
    createdAt: '2024-02-18',
    updatedAt: '2024-03-12',
  },
  {
    id: 'checklist-003',
    name: 'Date Night Spots',
    description: 'Private collection for special occasions',
    spaceIds: ['space-001', 'space-004', 'space-006', 'space-008'],
    isPublic: false,
    createdAt: '2024-03-01',
    updatedAt: '2024-03-20',
  },
];

// Achievement icons mapping
const ACHIEVEMENT_ICONS: Record<string, any> = {
  accessibility: Accessibility,
  star: Star,
  camera: Camera,
  users: Users,
  mapPin: MapPin,
  checkCircle: CheckCircle,
};

// Rarity colors
const RARITY_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  common: { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-700' },
  uncommon: { bg: 'bg-green-100', border: 'border-green-300', text: 'text-green-700' },
  rare: { bg: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-700' },
  legendary: { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-700' },
};

export default function ContributionsPage() {
  const [activeTab, setActiveTab] = useState<'reviews' | 'saved' | 'checklists' | 'achievements'>('reviews');
  const [showNewChecklistModal, setShowNewChecklistModal] = useState(false);

  // Calculate progress percentage for next level
  const progressPercentage = (
    ((MOCK_USER.stats.totalPointsCurrentLevel - MOCK_USER.stats.pointsForNextLevel) /
      (MOCK_USER.stats.pointsForNextLevel - 0)) *
    100
  );

  const handleDeleteReview = (reviewId: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      console.log('Deleting review:', reviewId);
      // TODO: Implement delete review API call
    }
  };

  const handleEditReview = (reviewId: string) => {
    console.log('Editing review:', reviewId);
    // TODO: Navigate to edit review page
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/spaces" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Contributions</h1>
              <p className="text-gray-600">Track your impact on the community</p>
            </div>
          </div>

          {/* User Profile Summary */}
          <div className="flex items-center gap-6 mb-8">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-blue to-primary-purple flex items-center justify-center text-white text-2xl font-bold">
                {MOCK_USER.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary-green rounded-full border-4 border-white flex items-center justify-center">
                <span className="text-white text-sm font-bold">{MOCK_USER.stats.contributorLevel}</span>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">{MOCK_USER.name}</h2>
              <p className="text-gray-600">
                Level {MOCK_USER.stats.contributorLevel} Contributor • Member since{' '}
                {new Date(MOCK_USER.memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
              
              {/* Progress to next level */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Level {MOCK_USER.stats.contributorLevel + 1}</span>
                  <span className="text-primary-blue font-medium">
                    {MOCK_USER.stats.pointsToNextLevel} points to go
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary-blue to-primary-purple h-2 rounded-full transition-all"
                    style={{ width: `${Math.max(0, Math.min(100, progressPercentage))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Reviews</span>
              </div>
              <p className="text-2xl font-bold text-blue-700">{MOCK_USER.stats.reviewsWritten}</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-900">Helpful Votes</span>
              </div>
              <p className="text-2xl font-bold text-green-700">{MOCK_USER.stats.helpfulVotes}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-900">Features</span>
              </div>
              <p className="text-2xl font-bold text-purple-700">{MOCK_USER.stats.featuresConfirmed}</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-900">Visited</span>
              </div>
              <p className="text-2xl font-bold text-orange-700">{MOCK_USER.stats.spacesVisited}</p>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 border border-pink-200">
              <div className="flex items-center gap-2 mb-2">
                <Camera className="w-5 h-5 text-pink-600" />
                <span className="text-sm font-medium text-pink-900">Photos</span>
              </div>
              <p className="text-2xl font-bold text-pink-700">{MOCK_USER.stats.photoUploads}</p>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-4 border border-indigo-200">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-indigo-600" />
                <span className="text-sm font-medium text-indigo-900">Checklists</span>
              </div>
              <p className="text-2xl font-bold text-indigo-700">{MOCK_USER.stats.checklistsCreated}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'reviews'
                  ? 'text-primary-blue border-primary-blue'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              My Reviews ({MOCK_USER_REVIEWS.length})
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'saved'
                  ? 'text-primary-blue border-primary-blue'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              Saved Spaces ({MOCK_SAVED_SPACES.length})
            </button>
            <button
              onClick={() => setActiveTab('checklists')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'checklists'
                  ? 'text-primary-blue border-primary-blue'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              Checklists ({MOCK_CHECKLISTS.length})
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'achievements'
                  ? 'text-primary-blue border-primary-blue'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              Achievements ({MOCK_USER.achievements.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* My Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {MOCK_USER_REVIEWS.map((review) => (
              <div key={review.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Space Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
                  <Link
                    href={`/spaces/${review.spaceId}`}
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gray-200 relative overflow-hidden">
                      {review.spacePhoto && (
                        <Image
                          src={review.spacePhoto}
                          alt={review.spaceName}
                          fill
                          className="object-cover"
                          placeholder="blur"
                          blurDataURL={blurDataURLs.space}
                          sizes="48px"
                        />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{review.spaceName}</h3>
                      <p className="text-sm text-gray-600">
                        Reviewed on {new Date(review.visitDate).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditReview(review.id)}
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Review Content */}
                <div className="p-6">
                  {/* Overall Rating */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= review.overallRating
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{review.overallRating.toFixed(1)}</span>
                  </div>

                  {/* Review Title & Content */}
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{review.title}</h4>
                  <p className="text-gray-700 mb-4">{review.content}</p>

                  {/* Category Ratings */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Accessibility className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-600">Accessibility:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.accessibility.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-green-600" />
                      <span className="text-gray-600">Staff:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.staffBehavior.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <span className="text-gray-600">Cleanliness:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.cleanliness.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="w-4 h-4 text-orange-600" />
                      <span className="text-gray-600">Safety:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.safetyFeeling.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Heart className="w-4 h-4 text-red-600" />
                      <span className="text-gray-600">Inclusivity:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.inclusivity.toFixed(1)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-gray-600">Sensory:</span>
                      <span className="font-semibold text-gray-900">{review.categoryRatings.sensoryComfort.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Helpful Votes */}
                  <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-600">
                        <span className="font-semibold text-green-600">{review.helpfulCount}</span> found this helpful
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-primary-blue">
                      <CheckCircle className="w-4 h-4" />
                      <span>Verified Visit</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Saved Spaces Tab */}
        {activeTab === 'saved' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Saved Spaces ({MOCK_SAVED_SPACES.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_SAVED_SPACES.map((space) => (
                <SpaceCard key={space.id} space={space} isSaved={true} />
              ))}
            </div>
          </div>
        )}

        {/* Checklists Tab */}
        {activeTab === 'checklists' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                My Checklists ({MOCK_CHECKLISTS.length})
              </h2>
              <button
                onClick={() => setShowNewChecklistModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Checklist
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {MOCK_CHECKLISTS.map((checklist) => (
                <div
                  key={checklist.id}
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{checklist.name}</h3>
                        {checklist.isPublic ? (
                          <span title="Public">
                            <Globe className="w-4 h-4 text-green-600" />
                          </span>
                        ) : (
                          <span title="Private">
                            <Lock className="w-4 h-4 text-gray-900" />
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{checklist.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{checklist.spaceIds.length} spaces</span>
                        <span>•</span>
                        <span>Updated {new Date(checklist.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreHorizontal className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/checklists/${checklist.id}`}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors text-center font-medium"
                    >
                      View
                    </Link>
                    <button className="flex-1 px-4 py-2 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors font-medium">
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Achievements ({MOCK_USER.achievements.length})
              </h2>
              <p className="text-gray-600">
                Earn badges by contributing to the community and helping others find safe spaces
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_USER.achievements.map((achievement) => {
                const IconComponent = ACHIEVEMENT_ICONS[achievement.icon];
                const rarityStyle = RARITY_COLORS[achievement.rarity];

                return (
                  <div
                    key={achievement.id}
                    className={`${rarityStyle.bg} rounded-xl border-2 ${rarityStyle.border} p-6 hover:shadow-lg transition-shadow`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-full ${rarityStyle.bg} border-2 ${rarityStyle.border} flex items-center justify-center`}>
                        {IconComponent && (
                          <IconComponent className={`w-8 h-8 ${rarityStyle.text}`} />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className={`font-bold text-lg ${rarityStyle.text} mb-1`}>
                          {achievement.name}
                        </h3>
                        <p className="text-gray-700 text-sm mb-2">{achievement.description}</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${rarityStyle.bg} ${rarityStyle.text} border ${rarityStyle.border}`}>
                            {achievement.rarity.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-600">
                            Earned {new Date(achievement.earnedDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
