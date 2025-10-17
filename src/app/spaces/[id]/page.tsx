'use client';

import { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Share2, 
  Heart, 
  Flag, 
  MapPin, 
  Phone, 
  Globe, 
  Clock, 
  DollarSign,
  Star,
  CheckCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Navigation,
  Accessibility,
  Users,
  Brain,
  Shield,
  Sparkles,
  Loader2
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { blurDataURLs } from '@/lib/image-blur';
import { SafeSpace, SpaceReview } from '@/types/safeSpace';
import { 
  ACCESSIBILITY_FEATURES, 
  INCLUSION_FEATURES, 
  NEURODIVERSITY_FEATURES, 
  SAFETY_FEATURES,
  RATING_CATEGORIES 
} from '@/lib/constants/safeSpaces';
import { SpaceCard } from '@/components/spaces/SpaceCard';

// Icon mapping helper
const RATING_ICONS: Record<string, any> = {
  accessibility: Accessibility,
  staffBehavior: Users,
  cleanliness: Sparkles,
  safetyFeeling: Shield,
  inclusivity: Heart,
  sensoryComfort: Brain
};

// Mock data - will be replaced with actual data fetching
const MOCK_SPACE: SafeSpace = {
  id: '1',
  name: 'Café Harmony',
  description: 'A welcoming space for all with focus on accessibility and quiet corners. We pride ourselves on creating an inclusive environment where everyone feels safe, comfortable, and valued.',
  category: 'restaurant_cafe',
  address: {
    street: '123 Main Street',
    city: 'Downtown',
    state: 'CA',
    zipCode: '90210',
    coordinates: { lat: 34.0522, lng: -118.2437 }
  },
  phone: '(555) 123-4567',
  website: 'https://cafeharmony.example.com',
  hours: {
    monday: { open: '07:00', close: '21:00' },
    tuesday: { open: '07:00', close: '21:00' },
    wednesday: { open: '07:00', close: '21:00' },
    thursday: { open: '07:00', close: '21:00' },
    friday: { open: '07:00', close: '21:00' },
    saturday: { open: '08:00', close: '22:00' },
    sunday: { open: '08:00', close: '22:00' }
  },
  priceRange: '$$',
  photos: [
    { id: '1', url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800', thumbnailUrl: '', uploadedBy: 'user1', uploadedAt: new Date(), verified: true, verificationCount: 12 },
    { id: '2', url: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=800', thumbnailUrl: '', uploadedBy: 'user2', uploadedAt: new Date(), verified: true, verificationCount: 8 },
    { id: '3', url: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800', thumbnailUrl: '', uploadedBy: 'user3', uploadedAt: new Date(), verified: true, verificationCount: 15 }
  ],
  ratings: {
    overall: 4.2,
    totalReviews: 124,
    breakdown: {
      accessibility: 4.5,
      staffBehavior: 4.3,
      cleanliness: 4.2,
      safetyFeeling: 4.6,
      inclusivity: 4.4,
      sensoryComfort: 4.1
    }
  },
  features: {
    accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'automatic_doors', 'wide_aisles'],
    inclusion: ['lgbtq_friendly', 'gender_neutral_facilities', 'multilingual_support'],
    neurodiversity: ['quiet_environment', 'sensory_friendly', 'low_stimulation_areas'],
    safety: ['well_lit', 'clean_facilities', 'staff_training']
  },
  featureConfirmations: {
    wheelchair_ramp: { confirmed: 95, denied: 2, lastUpdated: new Date() },
    accessible_restrooms: { confirmed: 87, denied: 5, lastUpdated: new Date() },
    lgbtq_friendly: { confirmed: 112, denied: 1, lastUpdated: new Date() },
    quiet_environment: { confirmed: 78, denied: 8, lastUpdated: new Date() }
  },
  verification: {
    communityVerified: true,
    ownerClaimed: true,
    certifications: ['Accessibility Champion', 'LGBTQ+ Affirming', 'Community Verified Excellence'],
    verifiedDate: new Date('2024-01-15')
  },
  distance: 1.2,
  createdAt: new Date('2023-06-10'),
  updatedAt: new Date(),
  submittedBy: 'user123'
};

const MOCK_REVIEWS: SpaceReview[] = [
  {
    id: '1',
    spaceId: '1',
    userId: 'user1',
    userName: 'Sarah M.',
    isAnonymous: false,
    overallRating: 5,
    categoryRatings: {
      accessibility: 5,
      staffBehavior: 5,
      cleanliness: 4,
      safetyFeeling: 5,
      inclusivity: 5,
      sensoryComfort: 4
    },
    title: 'Most accessible café I\'ve visited!',
    content: 'As a wheelchair user, this is the most accessible cafe I\'ve visited. Ramps everywhere, wide doorways, and the staff are incredibly helpful and understanding. The quiet corner is perfect for when I need some calm time.',
    photos: [],
    visitDate: new Date('2024-10-01'),
    visitWith: 'solo',
    visitPurpose: 'work',
    confirmedFeatures: {
      accessibility: ['wheelchair_ramp', 'accessible_restrooms', 'automatic_doors'],
      inclusion: ['lgbtq_friendly'],
      neurodiversity: ['quiet_environment'],
      safety: ['well_lit', 'clean_facilities']
    },
    helpfulCount: 23,
    reportCount: 0,
    createdAt: new Date('2024-10-01'),
    updatedAt: new Date('2024-10-01')
  },
  {
    id: '2',
    spaceId: '1',
    userId: 'user2',
    userName: 'Alex T.',
    isAnonymous: false,
    overallRating: 4,
    categoryRatings: {
      accessibility: 4,
      staffBehavior: 4,
      cleanliness: 4,
      safetyFeeling: 5,
      inclusivity: 5,
      sensoryComfort: 5
    },
    title: 'Perfect sensory-friendly space',
    content: 'Finally a quiet space where I can focus! The sensory-friendly hours are perfect for my needs. Lighting is just right, not too bright. Staff understand when I need space.',
    photos: [],
    visitDate: new Date('2024-09-28'),
    visitWith: 'solo',
    visitPurpose: 'quiet_time',
    confirmedFeatures: {
      accessibility: ['wheelchair_ramp'],
      inclusion: [],
      neurodiversity: ['quiet_environment', 'sensory_friendly', 'low_stimulation_areas'],
      safety: ['staff_training']
    },
    helpfulCount: 15,
    reportCount: 0,
    createdAt: new Date('2024-09-28'),
    updatedAt: new Date('2024-09-28')
  }
];

// Mock similar spaces
const MOCK_SIMILAR_SPACES: SafeSpace[] = [
  {
    ...MOCK_SPACE,
    id: '2',
    name: 'Quiet Grounds Coffee',
    description: 'Peaceful café with dedicated quiet zones',
    ratings: { ...MOCK_SPACE.ratings, overall: 4.5, totalReviews: 89 },
    distance: 0.8,
    photos: [{ ...MOCK_SPACE.photos[0], id: '2-1', url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400' }]
  },
  {
    ...MOCK_SPACE,
    id: '3',
    name: 'The Welcoming Table',
    description: 'Inclusive restaurant with accessible dining',
    ratings: { ...MOCK_SPACE.ratings, overall: 4.3, totalReviews: 67 },
    distance: 1.5,
    photos: [{ ...MOCK_SPACE.photos[0], id: '3-1', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400' }]
  },
  {
    ...MOCK_SPACE,
    id: '4',
    name: 'Sensory Friendly Café',
    description: 'Designed for neurodivergent visitors',
    ratings: { ...MOCK_SPACE.ratings, overall: 4.7, totalReviews: 112 },
    distance: 2.1,
    photos: [{ ...MOCK_SPACE.photos[0], id: '4-1', url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400' }]
  }
];

export default function SpaceDetailPage({ params }: { params: { id: string } }) {
  const [space, setSpace] = useState<SafeSpace | null>(null);
  const [reviews, setReviews] = useState<SpaceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expandedFeatures, setExpandedFeatures] = useState({
    accessibility: true,
    inclusion: false,
    neurodiversity: false,
    safety: false
  });

  // Fetch space data from API
  useEffect(() => {
    const fetchSpace = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/spaces/${params.id}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Space not found');
          }
          throw new Error('Failed to load space details');
        }
        
        const data = await response.json();
        
        // Transform API data to match SafeSpace type
        const transformedSpace: SafeSpace = {
          id: data.id,
          name: data.name,
          description: data.description || '',
          category: data.category || 'other',
          address: {
            street: data.address || '',
            city: data.city || '',
            state: data.state || '',
            zipCode: data.zip_code || '',
            coordinates: data.coordinates || { lat: 0, lng: 0 }
          },
          phone: data.phone || '',
          website: data.website || '',
          hours: data.hours || {},
          priceRange: data.price_range || '$$',
          photos: (data.space_photos || []).map((photo: any) => ({
            id: photo.id || Math.random().toString(),
            url: photo.url,
            thumbnailUrl: photo.url,
            uploadedBy: photo.uploaded_by || 'anonymous',
            uploadedAt: new Date(photo.created_at || Date.now()),
            verified: true,
            verificationCount: 0
          })),
          ratings: {
            overall: data.average_rating || 0,
            totalReviews: data.total_reviews || 0,
            breakdown: data.rating_breakdown || {
              accessibility: 0,
              staffBehavior: 0,
              cleanliness: 0,
              safetyFeeling: 0,
              inclusivity: 0,
              sensoryComfort: 0
            }
          },
          features: data.features || {
            accessibility: [],
            inclusion: [],
            neurodiversity: [],
            safety: []
          },
          featureConfirmations: {},
          verification: {
            communityVerified: data.verified || false,
            ownerClaimed: data.owner_claimed || false,
            certifications: data.certifications || []
          },
          submittedBy: data.submitted_by || '',
          createdAt: new Date(data.created_at || Date.now()),
          updatedAt: new Date(data.updated_at || Date.now())
        };
        
        setSpace(transformedSpace);
        
        // Transform reviews if available
        if (data.reviews && Array.isArray(data.reviews)) {
          const transformedReviews: SpaceReview[] = data.reviews.map((review: any) => ({
            id: review.id,
            spaceId: data.id,
            userId: review.user_id,
            userName: review.user_profiles?.display_name || 'Anonymous',
            isAnonymous: !review.user_profiles?.display_name,
            overallRating: review.rating || 0,
            categoryRatings: review.category_ratings || {},
            title: review.title || '',
            content: review.comment || '',
            photos: [],
            visitDate: new Date(review.visit_date || review.created_at),
            visitWith: review.visit_with || 'solo',
            visitPurpose: review.visit_purpose || 'general',
            confirmedFeatures: review.confirmed_features || {},
            helpfulCount: review.helpful_count || 0,
            reportCount: 0,
            createdAt: new Date(review.created_at),
            updatedAt: new Date(review.updated_at || review.created_at)
          }));
          setReviews(transformedReviews);
        }
      } catch (err) {
        console.error('Error fetching space:', err);
        setError(err instanceof Error ? err.message : 'Failed to load space');
        // Fallback to mock data
        setSpace(MOCK_SPACE);
        setReviews(MOCK_REVIEWS);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSpace();
  }, [params.id]);

  const handleShare = async () => {
    if (!space) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: space.name,
          text: space.description,
          url: window.location.href
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const nextPhoto = () => {
    if (!space) return;
    setCurrentPhotoIndex((prev) => (prev + 1) % space.photos.length);
  };

  const prevPhoto = () => {
    if (!space) return;
    setCurrentPhotoIndex((prev) => (prev - 1 + space.photos.length) % space.photos.length);
  };

  const toggleFeatureSection = (section: keyof typeof expandedFeatures) => {
    setExpandedFeatures(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-lg text-gray-600">Loading space details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !space) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <p className="text-lg text-yellow-800 mb-2">⚠️ {error || 'Space not found'}</p>
            <p className="text-gray-600 text-sm">
              {error === 'Space not found' 
                ? 'This space may have been removed or the ID is incorrect.' 
                : 'Could not connect to database. Please try again later.'}
            </p>
          </div>
          <Link
            href="/spaces"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Spaces
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Actions */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/spaces"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Spaces</span>
            </Link>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => setSaved(!saved)}
                className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  saved ? 'text-red-600' : 'text-gray-600'
                }`}
                aria-label={saved ? 'Unsave' : 'Save'}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
              </button>
              <button
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Report"
              >
                <Flag className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Gallery - Responsive */}
      <div className="bg-black relative h-64 sm:h-80 md:h-96 lg:h-[32rem] xl:h-[40rem]">
        {space.photos.length > 0 ? (
          <>
            <Image
              src={space.photos[currentPhotoIndex].url}
              alt={`${space.name} - Photo ${currentPhotoIndex + 1}`}
              fill
              className="object-contain"
              priority
              sizes="100vw"
              placeholder="blur"
              blurDataURL={blurDataURLs.space}
            />
            
            {/* Photo Navigation */}
            {space.photos.length > 1 && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-all hover:scale-110 min-w-[48px] min-h-[48px] flex items-center justify-center"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 rounded-full transition-all hover:scale-110 min-w-[48px] min-h-[48px] flex items-center justify-center"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                
                {/* Photo Counter */}
                <div className="absolute bottom-20 sm:bottom-4 right-2 sm:right-4 bg-black/70 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium backdrop-blur-sm">
                  {currentPhotoIndex + 1} / {space.photos.length}
                </div>
                
                {/* Thumbnail Strip - Hidden on mobile, visible on tablet+ */}
                <div className="hidden sm:flex absolute bottom-4 left-4 right-4 gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {space.photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      onClick={() => setCurrentPhotoIndex(idx)}
                      className={`flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        idx === currentPhotoIndex
                          ? 'border-white scale-105 shadow-lg'
                          : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105'
                      }`}
                    >
                      <Image
                        src={photo.url}
                        alt={`Thumbnail ${idx + 1}`}
                        width={80}
                        height={80}
                        className="object-cover w-full h-full"
                        placeholder="blur"
                        blurDataURL={blurDataURLs.space}
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
            
            <button
              onClick={() => setShowPhotoModal(true)}
              className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-black/50 hover:bg-black/70 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg transition-all flex items-center gap-2 text-sm sm:text-base min-h-[48px] backdrop-blur-sm hover:scale-105"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">View All Photos</span>
              <span className="sm:hidden">View All</span>
            </button>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 gap-4">
            <MapPin className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-gray-600" />
            <p className="text-gray-400 text-sm sm:text-base">No photos available</p>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Info */}
            <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                {space.verification.communityVerified && (
                  <span className="inline-flex items-center gap-1.5 bg-primary-green text-white px-3 py-1.5 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Community Verified
                  </span>
                )}
                {space.verification.ownerClaimed && (
                  <span className="inline-flex items-center gap-1.5 bg-primary-blue text-white px-3 py-1.5 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Owner Claimed
                  </span>
                )}
                {space.verification.certifications.map((cert, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 bg-amber-500 text-white px-3 py-1.5 rounded-full text-sm font-medium"
                  >
                    <Award className="w-4 h-4" />
                    {cert}
                  </span>
                ))}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                {space.name}
              </h1>

              {/* Rating */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 sm:w-5 sm:h-5 ${
                          i < Math.floor(space.ratings.overall)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg sm:text-xl font-bold text-gray-900">
                    {space.ratings.overall.toFixed(1)}
                  </span>
                  <span className="text-sm sm:text-base text-gray-600">
                    ({space.ratings.totalReviews} reviews)
                  </span>
                </div>
              </div>

              {/* Accessibility Quick Indicators */}
              <div className="flex flex-wrap gap-2 mb-6 pb-6 border-b border-gray-200">
                {space.features.accessibility.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium">
                    <Accessibility className="w-4 h-4" />
                    <span>{space.features.accessibility.length} Accessibility Features</span>
                  </div>
                )}
                {space.features.inclusion.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium">
                    <Heart className="w-4 h-4" />
                    <span>{space.features.inclusion.length} Inclusive Features</span>
                  </div>
                )}
                {space.features.neurodiversity.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium">
                    <Brain className="w-4 h-4" />
                    <span>{space.features.neurodiversity.length} Neurodiversity Features</span>
                  </div>
                )}
                {space.features.safety.length > 0 && (
                  <div className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium">
                    <Shield className="w-4 h-4" />
                    <span>{space.features.safety.length} Safety Features</span>
                  </div>
                )}
              </div>

              <p className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed mb-6">
                {space.description}
              </p>

              {/* Contact Info */}
              <div className="space-y-3 border-t border-gray-200 pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-900 font-medium">{space.address.street}</p>
                    <p className="text-gray-600">
                      {space.address.city}, {space.address.state} {space.address.zipCode}
                    </p>
                    {space.distance !== undefined && (
                      <p className="text-primary-blue text-sm mt-1">
                        {space.distance.toFixed(1)} miles away
                      </p>
                    )}
                  </div>
                </div>

                {space.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <a
                      href={`tel:${space.phone}`}
                      className="text-primary-blue hover:underline"
                    >
                      {space.phone}
                    </a>
                  </div>
                )}

                {space.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <a
                      href={space.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-blue hover:underline flex items-center gap-1"
                    >
                      Visit Website
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}

                {space.priceRange && (
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-900 font-medium">{space.priceRange}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-gray-200">
                <button className="flex-1 flex items-center justify-center gap-2 bg-primary-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors">
                  <Navigation className="w-5 h-5" />
                  Get Directions
                </button>
                <Link
                  href={`/spaces/${space.id}/review`}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-primary-blue text-primary-blue px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  <Star className="w-5 h-5" />
                  Write Review
                </Link>
              </div>
            </div>

            {/* Rating Breakdown */}
            <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Community Rating Breakdown
              </h2>
              <div className="space-y-4">
                {Object.entries(RATING_CATEGORIES).map(([key, category]) => {
                  const rating = space.ratings.breakdown[key as keyof typeof space.ratings.breakdown];
                  const percentage = (rating / 5) * 100;
                  const IconComponent = RATING_ICONS[key];
                  
                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {IconComponent && <IconComponent className="w-5 h-5" style={{ color: category.color }} />}
                          <span className="font-medium text-gray-900">{category.label}</span>
                        </div>
                        <span className="font-bold text-gray-900">{rating.toFixed(1)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%`, backgroundColor: category.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Feature Confirmations */}
            <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Detailed Feature Confirmations
              </h2>
              
              <div className="space-y-6">
                {/* Accessibility Features */}
                <FeatureSection
                  title="Accessibility Features"
                  features={space.features.accessibility}
                  featureDefinitions={ACCESSIBILITY_FEATURES}
                  confirmations={space.featureConfirmations}
                  color="text-primary-blue"
                  bgColor="bg-blue-50"
                  isExpanded={expandedFeatures.accessibility}
                  onToggle={() => toggleFeatureSection('accessibility')}
                />

                {/* Inclusion Features */}
                <FeatureSection
                  title="Identity & Inclusion"
                  features={space.features.inclusion}
                  featureDefinitions={INCLUSION_FEATURES}
                  confirmations={space.featureConfirmations}
                  color="text-primary-purple"
                  bgColor="bg-purple-50"
                  isExpanded={expandedFeatures.inclusion}
                  onToggle={() => toggleFeatureSection('inclusion')}
                />

                {/* Neurodiversity Features */}
                <FeatureSection
                  title="Neurodiversity Support"
                  features={space.features.neurodiversity}
                  featureDefinitions={NEURODIVERSITY_FEATURES}
                  confirmations={space.featureConfirmations}
                  color="text-primary-green"
                  bgColor="bg-green-50"
                  isExpanded={expandedFeatures.neurodiversity}
                  onToggle={() => toggleFeatureSection('neurodiversity')}
                />

                {/* Safety Features */}
                <FeatureSection
                  title="Safety & Comfort"
                  features={space.features.safety}
                  featureDefinitions={SAFETY_FEATURES}
                  confirmations={space.featureConfirmations}
                  color="text-caution-orange"
                  bgColor="bg-orange-50"
                  isExpanded={expandedFeatures.safety}
                  onToggle={() => toggleFeatureSection('safety')}
                />
              </div>
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Community Reviews ({reviews.length})
                </h2>
                <Link
                  href={`/spaces/${space.id}/review`}
                  className="text-primary-blue hover:text-blue-600 font-medium"
                >
                  Write a Review →
                </Link>
              </div>

              <div className="space-y-6">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>

              {reviews.length > 2 && (
                <div className="text-center mt-6">
                  <button className="text-primary-blue hover:text-blue-600 font-medium">
                    Load More Reviews →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Hours */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-blue" />
                  Hours
                </h3>
                <div className="space-y-2">
                  {Object.entries(space.hours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between text-sm">
                      <span className="capitalize text-gray-600">{day}</span>
                      <span className="font-medium text-gray-900">
                        {hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Similar Spaces */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                  Similar Spaces Nearby
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Other highly-rated spaces with similar features
                </p>
                <div className="space-y-4">
                  {MOCK_SIMILAR_SPACES.map((similarSpace) => (
                    <Link
                      key={similarSpace.id}
                      href={`/spaces/${similarSpace.id}`}
                      className="flex gap-3 sm:gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all border border-gray-200 hover:border-blue-300 hover:shadow-md group"
                    >
                      {/* Image */}
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                        {similarSpace.photos.length > 0 ? (
                          <Image
                            src={similarSpace.photos[0].url}
                            alt={similarSpace.name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                            sizes="(max-width: 640px) 80px, 96px"
                            placeholder="blur"
                            blurDataURL={blurDataURLs.space}
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full">
                            <MapPin className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors text-sm sm:text-base">
                          {similarSpace.name}
                        </h4>
                        <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-2">
                          {similarSpace.description}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs sm:text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 sm:w-4 sm:h-4 text-amber-400 fill-amber-400" />
                            <span className="font-semibold text-gray-900">{similarSpace.ratings.overall.toFixed(1)}</span>
                            <span className="text-gray-500">({similarSpace.ratings.totalReviews})</span>
                          </div>
                          {similarSpace.distance && (
                            <>
                              <span className="hidden sm:inline text-gray-400">•</span>
                              <div className="flex items-center gap-1 text-gray-600">
                                <Navigation className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span>{similarSpace.distance.toFixed(1)} km away</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/spaces?category=${space.category}`}
                  className="mt-4 flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all border border-blue-200 hover:border-blue-300 min-h-[48px]"
                >
                  <span>View All Similar Spaces</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Feature Section Component
interface FeatureSectionProps {
  title: string;
  features: string[];
  featureDefinitions: Record<string, any>;
  confirmations: Record<string, any>;
  color: string;
  bgColor: string;
  isExpanded: boolean;
  onToggle: () => void;
}

function FeatureSection({
  title,
  features,
  featureDefinitions,
  confirmations,
  color,
  bgColor,
  isExpanded,
  onToggle
}: FeatureSectionProps) {
  if (features.length === 0) return null;

  return (
    <div className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between mb-3 group"
      >
        <h3 className={`text-lg font-semibold ${color} group-hover:opacity-80 transition-opacity`}>
          {title} ({features.length})
        </h3>
        <ChevronRight
          className={`w-5 h-5 text-gray-400 transition-transform ${
            isExpanded ? 'rotate-90' : ''
          }`}
        />
      </button>

      {isExpanded && (
        <div className="space-y-3">
          {features.map((featureId) => {
            const feature = featureDefinitions[featureId];
            const confirmation = confirmations[featureId];
            
            if (!feature) return null;

            const totalVotes = confirmation
              ? confirmation.confirmed + confirmation.denied
              : 0;
            const confirmPercentage = confirmation
              ? Math.round((confirmation.confirmed / totalVotes) * 100)
              : 0;

            return (
              <div key={featureId} className={`${bgColor} rounded-lg p-4`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className={`w-5 h-5 ${color}`} />
                      <span className="font-medium text-gray-900">{feature.label}</span>
                    </div>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </div>

                {confirmation && totalVotes > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">
                        {confirmation.confirmed} confirmations
                      </span>
                      <span className={`font-semibold ${color}`}>
                        {confirmPercentage}% agree
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${color.replace('text-', 'bg-')}`}
                        style={{ width: `${confirmPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Review Card Component
function ReviewCard({ review }: { review: SpaceReview }) {
  return (
    <div className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">{review.userName}</span>
            <span className="text-sm text-gray-500">•</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.overallRating
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Visited {review.visitDate.toLocaleDateString()}
          </p>
        </div>
      </div>

      <h4 className="font-semibold text-gray-900 mb-2">{review.title}</h4>
      <p className="text-gray-700 mb-4">{review.content}</p>

      {/* Confirmed Features */}
      {(review.confirmedFeatures.accessibility.length > 0 ||
        review.confirmedFeatures.inclusion.length > 0 ||
        review.confirmedFeatures.neurodiversity.length > 0 ||
        review.confirmedFeatures.safety.length > 0) && (
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-sm text-gray-600">Confirmed:</span>
          {[
            ...review.confirmedFeatures.accessibility,
            ...review.confirmedFeatures.inclusion,
            ...review.confirmedFeatures.neurodiversity,
            ...review.confirmedFeatures.safety
          ].slice(0, 5).map((featureId, idx) => (
            <span
              key={idx}
              className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
            >
              {featureId.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-600">
        <button className="hover:text-primary-blue transition-colors">
          👍 Helpful ({review.helpfulCount})
        </button>
      </div>
    </div>
  );
}
