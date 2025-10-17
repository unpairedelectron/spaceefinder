'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Star, 
  Phone, 
  Mail, 
  Globe, 
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { highlightText, formatDistance, isOpenNow, getCategoryColor, formatCategory } from '@/lib/utils/searchHelpers';

interface EnhancedResultCardProps {
  space: any;
  searchQuery?: string;
  showPreview?: boolean;
}

export function EnhancedResultCard({ space, searchQuery = '', showPreview = true }: EnhancedResultCardProps) {
  const [showQuickPreview, setShowQuickPreview] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const isOpen = isOpenNow(space.hours);
  const distance = space.distance ? formatDistance(space.distance) : null;
  const rating = space.rating || 0;
  const reviewCount = space.review_count || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => showPreview && setShowQuickPreview(true)}
      onMouseLeave={() => setShowQuickPreview(false)}
      className="relative group"
    >
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Image/Avatar */}
          <div className="relative flex-shrink-0">
            {space.photos && space.photos.length > 0 ? (
              <div className="w-full sm:w-24 h-48 sm:h-24 rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={space.photos[0]}
                  alt={space.name}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => setImageLoaded(true)}
                />
                {!imageLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full sm:w-24 h-48 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-4xl font-bold">
                {space.name.charAt(0)}
              </div>
            )}
            
            {/* Open/Closed Badge */}
            {isOpen !== null && (
              <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold shadow-lg ${
                isOpen 
                  ? 'bg-green-500 text-white' 
                  : 'bg-red-500 text-white'
              }`}>
                {isOpen ? '🟢 Open' : '🔴 Closed'}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {highlightText(space.name, searchQuery)}
                </h3>
                
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {/* Category Badge */}
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(space.category)}`}>
                    {formatCategory(space.category)}
                  </span>
                  
                  {/* Verified Badge */}
                  {space.verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3" />
                      Verified
                    </span>
                  )}
                  
                  {/* Distance */}
                  {distance && (
                    <span className="inline-flex items-center gap-1 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      {distance}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Rating */}
            {rating > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(rating)
                          ? 'text-yellow-400 fill-yellow-400'
                          : i < rating
                          ? 'text-yellow-400 fill-yellow-400 opacity-50'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  <span className="font-semibold text-gray-900">{rating.toFixed(1)}</span>
                  {reviewCount > 0 && ` (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`}
                </span>
              </div>
            )}

            {/* Description */}
            {space.description && (
              <p className="text-sm sm:text-base text-gray-700 mb-4 line-clamp-2 leading-relaxed">
                {highlightText(space.description, searchQuery)}
              </p>
            )}

            {/* Features/Accessibility */}
            {space.accessibility_features && space.accessibility_features.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {space.accessibility_features.slice(0, 4).map((feature: string) => (
                  <span
                    key={feature}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 border border-green-200"
                  >
                    ✓ {feature}
                  </span>
                ))}
                {space.accessibility_features.length > 4 && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200">
                    +{space.accessibility_features.length - 4} more
                  </span>
                )}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-gray-200">
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                {space.phone && (
                  <a
                    href={`tel:${space.phone}`}
                    className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Phone className="w-4 h-4" />
                    <span className="hidden sm:inline">Call</span>
                  </a>
                )}
                {space.email && (
                  <a
                    href={`mailto:${space.email}`}
                    className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Mail className="w-4 h-4" />
                    <span className="hidden sm:inline">Email</span>
                  </a>
                )}
                {space.website && (
                  <a
                    href={space.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Globe className="w-4 h-4" />
                    <span className="hidden sm:inline">Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <a
                href={`/spaces/${space.id}`}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 font-semibold text-sm shadow-sm hover:shadow-md group"
              >
                <span>View Details</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Preview Popup on Hover */}
      {showQuickPreview && showPreview && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-xl shadow-2xl border-2 border-blue-200 p-4 pointer-events-none"
        >
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-semibold text-gray-700 mb-2">Quick Info</div>
              {space.address && (
                <div className="flex items-start gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-gray-900 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600 text-xs">{space.address}</span>
                </div>
              )}
              {space.hours && (
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-gray-900 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600 text-xs">
                    {isOpen ? 'Open now' : 'Currently closed'}
                  </span>
                </div>
              )}
            </div>
            <div>
              <div className="font-semibold text-gray-700 mb-2">Highlights</div>
              <ul className="space-y-1 text-xs text-gray-600">
                {space.verified && (
                  <li className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Community verified
                  </li>
                )}
                {space.accessibility_features?.includes('wheelchair_accessible') && (
                  <li className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Wheelchair accessible
                  </li>
                )}
                {space.accessibility_features?.includes('gender_neutral_bathrooms') && (
                  <li className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    Gender neutral bathrooms
                  </li>
                )}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// Skeleton loader for result cards
export function ResultCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 animate-pulse">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-24 h-48 sm:h-24 bg-gray-200 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-7 bg-gray-200 rounded w-2/3" />
          <div className="flex gap-2">
            <div className="h-5 w-20 bg-gray-200 rounded-full" />
            <div className="h-5 w-16 bg-gray-200 rounded-full" />
          </div>
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-4/5" />
          <div className="flex gap-2 pt-2">
            <div className="h-6 w-24 bg-gray-200 rounded-lg" />
            <div className="h-6 w-28 bg-gray-200 rounded-lg" />
            <div className="h-6 w-20 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
