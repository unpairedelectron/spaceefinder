'use client'

import React, { useState } from 'react'
import { Users, Calendar, Globe, Lock, Share2, Info, Clock, MapPin, Flame, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { SupportGroup } from './SupportGroupList'

interface SupportGroupCardProps {
  group: SupportGroup
  currentUserId?: string
  onJoin?: (groupId: string) => Promise<void>
  onLeave?: (groupId: string) => Promise<void>
  onShare?: (groupId: string) => void
}

export const SupportGroupCard: React.FC<SupportGroupCardProps> = ({
  group,
  currentUserId,
  onJoin,
  onLeave,
  onShare,
}) => {
  const [isJoining, setIsJoining] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const handleJoinLeave = async () => {
    if (isJoining) return

    setIsJoining(true)
    try {
      if (group.is_member) {
        await onLeave?.(group.id)
      } else {
        await onJoin?.(group.id)
      }
    } catch (error) {
      console.error('Error joining/leaving group:', error)
    } finally {
      setIsJoining(false)
    }
  }

  const handleShare = () => {
    if (onShare) {
      onShare(group.id)
    } else {
      // Default share behavior
      if (navigator.share) {
        navigator.share({
          title: group.name,
          text: group.description,
          url: window.location.href,
        })
      }
    }
  }

  const formatNextMeeting = (date: Date | string) => {
    const meetingDate = typeof date === 'string' ? new Date(date) : date
    const now = new Date()
    const diffMs = meetingDate.getTime() - now.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))

    if (diffDays > 7) {
      return meetingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } else if (diffDays > 0) {
      return `In ${diffDays} day${diffDays !== 1 ? 's' : ''}`
    } else if (diffHours > 0) {
      return `In ${diffHours} hour${diffHours !== 1 ? 's' : ''}`
    } else {
      return 'Starting soon'
    }
  }

  const getMemberAvatars = () => {
    // Generate mock avatars based on member count
    const avatarCount = Math.min(group.member_count, 5)
    const colors = [
      'from-blue-500 to-purple-600',
      'from-green-500 to-blue-600',
      'from-purple-500 to-pink-600',
      'from-orange-500 to-red-600',
      'from-teal-500 to-cyan-600',
    ]

    return Array.from({ length: avatarCount }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      initial: String.fromCharCode(65 + i), // A, B, C, etc.
    }))
  }

  const isFull = group.max_members ? group.member_count >= group.max_members : false
  const fillPercentage = group.max_members ? (group.member_count / group.max_members) * 100 : 0

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Cover Image */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100">
        {group.cover_image ? (
          <img
            src={group.cover_image}
            alt={group.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Users className="w-16 h-16 text-white opacity-50" />
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        {/* Type Badge */}
        <div className="absolute top-3 right-3">
          {group.type === 'public' ? (
            <Badge className="bg-green-500/90 backdrop-blur-sm text-white border-0 shadow-lg">
              <Globe className="w-3 h-3 mr-1" />
              Public
            </Badge>
          ) : (
            <Badge className="bg-purple-500/90 backdrop-blur-sm text-white border-0 shadow-lg">
              <Lock className="w-3 h-3 mr-1" />
              Private
            </Badge>
          )}
        </div>

        {/* Hot/New Badge */}
        <div className="absolute top-3 left-3 flex gap-2">
          {group.is_hot && (
            <Badge className="bg-orange-500/90 backdrop-blur-sm text-white border-0 shadow-lg">
              <Flame className="w-3 h-3 mr-1" />
              Hot
            </Badge>
          )}
          {group.is_new && (
            <Badge className="bg-green-500/90 backdrop-blur-sm text-white border-0 shadow-lg">
              <Sparkles className="w-3 h-3 mr-1" />
              New
            </Badge>
          )}
        </div>

        {/* Group Name Overlay */}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-bold text-white drop-shadow-lg line-clamp-2">{group.name}</h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Description */}
        <p className="text-sm text-gray-700 line-clamp-3 min-h-[60px]">{group.description}</p>

        {/* Tags */}
        {group.tags && group.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {group.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
              >
                {tag}
              </span>
            ))}
            {group.tags.length > 3 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                +{group.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Facilitator */}
        {group.facilitator_name && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-semibold">
              {group.facilitator_name[0].toUpperCase()}
            </div>
            <span>
              Facilitated by <span className="font-medium text-gray-900">{group.facilitator_name}</span>
            </span>
          </div>
        )}

        {/* Members */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {getMemberAvatars().map((avatar) => (
                <div
                  key={avatar.id}
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatar.color} flex items-center justify-center text-white text-xs font-semibold border-2 border-white shadow-sm`}
                >
                  {avatar.initial}
                </div>
              ))}
            </div>
            <div className="text-sm">
              <span className="font-semibold text-gray-900">{group.member_count}</span>
              <span className="text-gray-600"> member{group.member_count !== 1 ? 's' : ''}</span>
            </div>
          </div>
          {group.max_members && (
            <div className="text-xs text-gray-900">
              {isFull ? (
                <span className="text-red-600 font-medium">Full</span>
              ) : (
                <span>{group.max_members - group.member_count} spots left</span>
              )}
            </div>
          )}
        </div>

        {/* Capacity Bar (if max_members is set) */}
        {group.max_members && (
          <div className="space-y-1">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  fillPercentage >= 90 ? 'bg-red-500' : fillPercentage >= 70 ? 'bg-orange-500' : 'bg-green-500'
                }`}
                style={{ width: `${fillPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Next Meeting */}
        {group.next_meeting && (
          <div className="bg-blue-50 rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-900">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Next Meeting</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-700">{formatNextMeeting(group.next_meeting)}</span>
              {group.meeting_schedule && (
                <div className="flex items-center gap-1 text-xs text-blue-600">
                  <Clock className="w-3 h-3" />
                  <span>{group.meeting_schedule}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Category */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4" />
          <span className="capitalize">{group.category.replace('-', ' ')}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            onClick={handleJoinLeave}
            disabled={isJoining || (isFull && !group.is_member)}
            className={`flex-1 ${
              group.is_member
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
            }`}
          >
            {isJoining ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {group.is_member ? 'Leaving...' : 'Joining...'}
              </span>
            ) : isFull && !group.is_member ? (
              'Full'
            ) : group.is_member ? (
              'Leave Group'
            ) : (
              'Join Group'
            )}
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="px-3"
            aria-label="Share group"
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="px-3 py-2 rounded-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors"
            aria-label="More information"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>

        {/* Additional Info Panel */}
        {showInfo && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Category:</span>
              <span className="font-medium text-gray-900 capitalize">{group.category.replace('-', ' ')}</span>
            </div>
            {group.created_at && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="font-medium text-gray-900">
                  {new Date(group.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </span>
              </div>
            )}
            {group.meeting_schedule && (
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Schedule:</span>
                <span className="font-medium text-gray-900">{group.meeting_schedule}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
