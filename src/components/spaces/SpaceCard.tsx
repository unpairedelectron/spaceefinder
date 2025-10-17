'use client';

import { SafeSpace } from '@/types/safeSpace';
import { 
  Heart, 
  Navigation, 
  Star, 
  MapPin, 
  Clock, 
  Phone, 
  Globe, 
  DollarSign,
  CheckCircle,
  Award,
  Accessibility,
  Users,
  Volume1,
  Shield
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { blurDataURLs } from '@/lib/image-blur';
import { 
  ACCESSIBILITY_FEATURES, 
  INCLUSION_FEATURES, 
  NEURODIVERSITY_FEATURES, 
  SAFETY_FEATURES 
} from '@/lib/constants/safeSpaces';

interface SpaceCardProps {
  space: SafeSpace;
  onSave?: (spaceId: string) => void;
  onGetDirections?: (spaceId: string) => void;
  isSaved?: boolean;
  variant?: 'compact' | 'full';
}

export function SpaceCard({ 
  space, 
  onSave, 
  onGetDirections, 
  isSaved = false,
  variant = 'full' 
}: SpaceCardProps) {
  const [saved, setSaved] = useState(isSaved);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleSave = () => {
    setSaved(!saved);
    onSave?.(space.id);
  };

  const handleDirections = () => {
    onGetDirections?.(space.id);
  };

  // Get top 4 features to display
  const topFeatures = getTopFeatures(space);

  // Get current status
  const currentStatus = getCurrentStatus(space);

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
      {/* Photo Gallery */}
      <div className="relative h-48 sm:h-56 bg-gray-200 overflow-hidden">
        {space.photos.length > 0 ? (
          <>
            <Image
              src={space.photos[0].url}
              alt={space.name}
              fill
              className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
              placeholder="blur"
              blurDataURL={blurDataURLs.space}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              loading="lazy"
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-green"></div>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <MapPin className="w-16 h-16 text-gray-900" />
          </div>
        )}
        
        {/* Photo Count Badge */}
        {space.photos.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            +{space.photos.length - 1} photos
          </div>
        )}

        {/* Verification Badge */}
        {space.verification.communityVerified && (
          <div className="absolute top-2 right-2 bg-primary-green text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg">
            <CheckCircle className="w-3 h-3" />
            <span className="font-medium">Community Verified</span>
          </div>
        )}

        {/* Certification Badge */}
        {space.verification.certifications.length > 0 && (
          <div className="absolute top-2 left-2 bg-amber-500 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg">
            <Award className="w-3 h-3" />
            <span className="font-medium">Certified</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="mb-3">
          <Link href={`/spaces/${space.id}`} className="group">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1 group-hover:text-primary-blue transition-colors line-clamp-1">
              {space.name}
            </h3>
          </Link>
          
          {/* Rating */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(space.ratings.overall)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold text-gray-900">
              {space.ratings.overall.toFixed(1)}
            </span>
            <span className="text-sm text-gray-900">
              ({space.ratings.totalReviews} reviews)
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 line-clamp-2">
            {space.description}
          </p>
        </div>

        {/* Feature Pills */}
        <div className="flex flex-wrap gap-2 mb-4">
          {topFeatures.map((feature) => (
            <div
              key={feature.id}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-full text-xs font-medium text-gray-700 border border-gray-200"
              title={feature.description}
            >
              <feature.Icon className="w-3.5 h-3.5" style={{ color: feature.color }} />
              <span>{feature.label}</span>
            </div>
          ))}
          {getTotalFeatureCount(space) > 4 && (
            <div className="flex items-center px-3 py-1.5 bg-gray-50 rounded-full text-xs font-medium text-gray-900 border border-gray-200">
              +{getTotalFeatureCount(space) - 4} more
            </div>
          )}
        </div>

        {/* Location & Info */}
        <div className="space-y-2 mb-4 text-sm text-gray-600">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-900" />
            <div className="flex-1">
              {space.distance !== undefined && (
                <span className="font-medium text-gray-900">{space.distance.toFixed(1)} mi</span>
              )}
              {space.distance !== undefined && ' • '}
              <span>{space.address.street}</span>
              {currentStatus && (
                <>
                  {' • '}
                  <span className={currentStatus.isOpen ? 'text-primary-green font-medium' : 'text-red-600 font-medium'}>
                    {currentStatus.text}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Additional Info Row */}
          <div className="flex items-center gap-3 flex-wrap">
            {space.phone && (
              <div className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-gray-900" />
                <span className="text-xs">{space.phone}</span>
              </div>
            )}
            {space.website && (
              <div className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-gray-900" />
                <a 
                  href={space.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-primary-blue hover:underline"
                >
                  Website
                </a>
              </div>
            )}
            {space.priceRange && (
              <div className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-gray-900" />
                <span className="text-xs font-medium text-gray-700">{space.priceRange}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <button
            onClick={handleSave}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              saved
                ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
            }`}
            aria-label={saved ? 'Remove from saved' : 'Save space'}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            onClick={handleDirections}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition-colors"
            aria-label="Get directions"
          >
            <Navigation className="w-4 h-4" />
            <span className="hidden sm:inline">Directions</span>
          </button>

          <Link
            href={`/spaces/${space.id}/review`}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm bg-primary-blue text-white hover:bg-blue-600 transition-colors"
            aria-label="Write review"
          >
            <Star className="w-4 h-4" />
            <span className="hidden sm:inline">Review</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

// Helper Functions
function getTopFeatures(space: SafeSpace) {
  const features = [];

  // Add accessibility features
  for (const feature of space.features.accessibility) {
    const info = ACCESSIBILITY_FEATURES[feature];
    if (info) {
      features.push({
        id: feature,
        label: info.label,
        description: info.description,
        Icon: Accessibility,
        color: '#3B82F6',
      });
    }
  }

  // Add inclusion features
  for (const feature of space.features.inclusion) {
    const info = INCLUSION_FEATURES[feature];
    if (info) {
      features.push({
        id: feature,
        label: info.label,
        description: info.description,
        Icon: Users,
        color: '#8B5CF6',
      });
    }
  }

  // Add neurodiversity features
  for (const feature of space.features.neurodiversity) {
    const info = NEURODIVERSITY_FEATURES[feature];
    if (info) {
      features.push({
        id: feature,
        label: info.label,
        description: info.description,
        Icon: Volume1,
        color: '#10B981',
      });
    }
  }

  // Add safety features
  for (const feature of space.features.safety) {
    const info = SAFETY_FEATURES[feature];
    if (info) {
      features.push({
        id: feature,
        label: info.label,
        description: info.description,
        Icon: Shield,
        color: '#F59E0B',
      });
    }
  }

  // Return top 4 features
  return features.slice(0, 4);
}

function getTotalFeatureCount(space: SafeSpace): number {
  return (
    space.features.accessibility.length +
    space.features.inclusion.length +
    space.features.neurodiversity.length +
    space.features.safety.length
  );
}

function getCurrentStatus(space: SafeSpace): { isOpen: boolean; text: string } | null {
  const now = new Date();
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];
  const hours = space.hours[dayOfWeek];

  if (!hours || hours.closed) {
    return { isOpen: false, text: 'Closed' };
  }

  const currentTime = now.getHours() * 60 + now.getMinutes();
  const [openHour, openMin] = hours.open.split(':').map(Number);
  const [closeHour, closeMin] = hours.close.split(':').map(Number);
  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;

  if (currentTime >= openTime && currentTime < closeTime) {
    return { isOpen: true, text: `Open until ${hours.close}` };
  }

  return { isOpen: false, text: 'Closed' };
}
