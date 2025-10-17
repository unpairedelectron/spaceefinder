'use client'

import React from 'react'
import { Calendar, MapPin, Star, Clock, Award, CheckCircle, Heart, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface Provider {
  id: string
  name: string
  title: string
  type: 'therapist' | 'counselor' | 'psychiatrist' | 'social_worker' | 'coach'
  specialties: string[]
  profile_image_url?: string
  bio?: string
  rating?: number
  review_count?: number
  years_experience?: number
  credentials?: string[]
  location?: string
  distance?: number
  availability_status?: 'available' | 'limited' | 'unavailable'
  next_available?: Date | string
  session_types?: Array<'in_person' | 'video_call' | 'phone_call'>
  accepts_insurance?: boolean
  languages?: string[]
  is_accepting_new_clients?: boolean
  hourly_rate?: number
  is_saved?: boolean
}

interface ProviderCardProps {
  provider: Provider
  onBook?: (providerId: string) => void
  onSave?: (providerId: string) => void
  onShare?: (providerId: string) => void
  onViewProfile?: (providerId: string) => void
  compact?: boolean
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  onBook,
  onSave,
  onShare,
  onViewProfile,
  compact = false,
}) => {
  const getAvailabilityColor = () => {
    switch (provider.availability_status) {
      case 'available':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'limited':
        return 'bg-orange-100 text-orange-700 border-orange-300'
      case 'unavailable':
        return 'bg-red-100 text-red-700 border-red-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const getAvailabilityText = () => {
    switch (provider.availability_status) {
      case 'available':
        return 'Available Now'
      case 'limited':
        return 'Limited Availability'
      case 'unavailable':
        return 'Not Available'
      default:
        return 'Check Availability'
    }
  }

  const formatNextAvailable = (date: Date | string) => {
    const nextDate = typeof date === 'string' ? new Date(date) : date
    const now = new Date()
    const diffHours = Math.floor((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60))
    
    if (diffHours < 24) {
      return 'Today'
    } else if (diffHours < 48) {
      return 'Tomorrow'
    } else {
      return nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  const getTypeLabel = (type: Provider['type']) => {
    const labels = {
      therapist: 'Therapist',
      counselor: 'Counselor',
      psychiatrist: 'Psychiatrist',
      social_worker: 'Social Worker',
      coach: 'Coach',
    }
    return labels[type]
  }

  if (compact) {
    return (
      <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all p-4 border border-gray-200">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold overflow-hidden">
              {provider.profile_image_url ? (
                <img
                  src={provider.profile_image_url}
                  alt={provider.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{provider.name[0]}</span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-gray-900 truncate">{provider.name}</h3>
                <p className="text-sm text-gray-600">{provider.title}</p>
              </div>
              {provider.rating && (
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-medium">{provider.rating}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Badge className={`${getAvailabilityColor()} border text-xs`}>
                {getAvailabilityText()}
              </Badge>
              {provider.next_available && (
                <span className="text-xs text-gray-600">
                  Next: {formatNextAvailable(provider.next_available)}
                </span>
              )}
            </div>

            <Button onClick={() => onBook?.(provider.id)} size="sm" className="w-full">
              Book Appointment
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-gray-200 overflow-hidden group">
      {/* Header */}
      <div className="relative h-24 bg-gradient-to-r from-blue-500 to-purple-600">
        {/* Avatar - overlapping */}
        <div className="absolute -bottom-12 left-6">
          <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
              {provider.profile_image_url ? (
                <img
                  src={provider.profile_image_url}
                  alt={provider.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{provider.name[0]}</span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={() => onSave?.(provider.id)}
            className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-md"
            aria-label={provider.is_saved ? 'Unsave provider' : 'Save provider'}
          >
            <Heart className={`w-4 h-4 ${provider.is_saved ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
          </button>
          <button
            onClick={() => onShare?.(provider.id)}
            className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-md"
            aria-label="Share provider"
          >
            <Share2 className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="pt-14 px-6 pb-6 space-y-4">
        {/* Name and Title */}
        <div>
          <div className="flex items-start justify-between mb-1">
            <h3 className="text-xl font-bold text-gray-900">{provider.name}</h3>
            {provider.rating && (
              <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold text-yellow-700">{provider.rating}</span>
                {provider.review_count && (
                  <span className="text-xs text-yellow-600">({provider.review_count})</span>
                )}
              </div>
            )}
          </div>
          <p className="text-gray-600">{provider.title}</p>
          <Badge className="mt-2 bg-blue-100 text-blue-700 border-blue-300">
            {getTypeLabel(provider.type)}
          </Badge>
        </div>

        {/* Credentials & Experience */}
        {(provider.credentials || provider.years_experience) && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            {provider.credentials && (
              <div className="flex items-center gap-1">
                <Award className="w-4 h-4 text-purple-500" />
                <span>{provider.credentials.join(', ')}</span>
              </div>
            )}
            {provider.years_experience && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>{provider.years_experience} years exp</span>
              </div>
            )}
          </div>
        )}

        {/* Bio */}
        {provider.bio && (
          <p className="text-sm text-gray-700 line-clamp-3">{provider.bio}</p>
        )}

        {/* Specialties */}
        {provider.specialties && provider.specialties.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-900 mb-2">Specialties</p>
            <div className="flex flex-wrap gap-2">
              {provider.specialties.slice(0, 4).map((specialty, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200"
                >
                  {specialty}
                </span>
              ))}
              {provider.specialties.length > 4 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                  +{provider.specialties.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Location & Distance */}
        {provider.location && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 text-gray-900" />
            <span>{provider.location}</span>
            {provider.distance && <span className="text-gray-900">• {provider.distance} miles</span>}
          </div>
        )}

        {/* Session Types */}
        {provider.session_types && provider.session_types.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {provider.session_types.map((type) => (
              <Badge key={type} className="bg-green-50 text-green-700 border-green-200 text-xs">
                {type === 'in_person' && 'In Person'}
                {type === 'video_call' && 'Video Call'}
                {type === 'phone_call' && 'Phone Call'}
              </Badge>
            ))}
          </div>
        )}

        {/* Additional Info */}
        <div className="flex flex-wrap gap-3 text-sm">
          {provider.accepts_insurance && (
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span>Insurance Accepted</span>
            </div>
          )}
          {provider.languages && provider.languages.length > 1 && (
            <div className="text-gray-600">
              Speaks: {provider.languages.join(', ')}
            </div>
          )}
        </div>

        {/* Availability Status */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <Badge className={`${getAvailabilityColor()} border`}>
              {getAvailabilityText()}
            </Badge>
            {provider.next_available && (
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>Next: {formatNextAvailable(provider.next_available)}</span>
              </div>
            )}
          </div>

          {provider.hourly_rate && (
            <p className="text-sm text-gray-600 mb-3">
              Starting at <span className="font-semibold text-gray-900">${provider.hourly_rate}</span>/session
            </p>
          )}

          {!provider.is_accepting_new_clients && (
            <p className="text-sm text-orange-600 mb-3">
              Not currently accepting new clients
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            onClick={() => onBook?.(provider.id)}
            disabled={!provider.is_accepting_new_clients}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
          >
            Book Appointment
          </Button>
          <Button
            onClick={() => onViewProfile?.(provider.id)}
            variant="outline"
            className="px-4"
          >
            View Profile
          </Button>
        </div>
      </div>
    </div>
  )
}
