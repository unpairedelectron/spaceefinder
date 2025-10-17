'use client'

import React from 'react'
import { MessageSquare, Users, TrendingUp, Flame, Sparkles, ArrowRight, LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface ForumCategory {
  id: string
  name: string
  description: string
  icon: LucideIcon
  color: string // Tailwind color class like 'blue', 'purple', etc.
  post_count: number
  member_count: number
  last_post_at?: Date | string
  posts_today?: number
  is_hot?: boolean
  is_new?: boolean
  trending_score?: number
}

interface ForumCategoryCardProps {
  category: ForumCategory
  onClick?: (categoryId: string) => void
}

const formatRelativeTime = (date: Date | string): string => {
  const now = new Date()
  const then = typeof date === 'string' ? new Date(date) : date
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 5) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return then.toLocaleDateString()
}

const getGradientClasses = (color: string) => {
  const gradients: Record<string, string> = {
    blue: 'from-blue-500 to-purple-600',
    purple: 'from-purple-500 to-pink-600',
    green: 'from-green-500 to-teal-600',
    orange: 'from-orange-500 to-red-600',
    pink: 'from-pink-500 to-rose-600',
    teal: 'from-teal-500 to-cyan-600',
    indigo: 'from-indigo-500 to-purple-600',
    red: 'from-red-500 to-pink-600',
  }
  return gradients[color] || gradients.blue
}

const getBackgroundGradient = (color: string) => {
  const backgrounds: Record<string, string> = {
    blue: 'from-blue-50 to-purple-50',
    purple: 'from-purple-50 to-pink-50',
    green: 'from-green-50 to-teal-50',
    orange: 'from-orange-50 to-red-50',
    pink: 'from-pink-50 to-rose-50',
    teal: 'from-teal-50 to-cyan-50',
    indigo: 'from-indigo-50 to-purple-50',
    red: 'from-red-50 to-pink-50',
  }
  return backgrounds[color] || backgrounds.blue
}

const getBorderColor = (color: string) => {
  const borders: Record<string, string> = {
    blue: 'hover:border-blue-500',
    purple: 'hover:border-purple-500',
    green: 'hover:border-green-500',
    orange: 'hover:border-orange-500',
    pink: 'hover:border-pink-500',
    teal: 'hover:border-teal-500',
    indigo: 'hover:border-indigo-500',
    red: 'hover:border-red-500',
  }
  return borders[color] || borders.blue
}

export const ForumCategoryCard: React.FC<ForumCategoryCardProps> = ({ category, onClick }) => {
  const Icon = category.icon
  const gradientClasses = getGradientClasses(category.color)
  const backgroundGradient = getBackgroundGradient(category.color)
  const borderColor = getBorderColor(category.color)

  const handleClick = () => {
    onClick?.(category.id)
  }

  const getActivityLevel = () => {
    if (!category.posts_today) return null
    if (category.posts_today >= 20) return { label: 'Very Active', color: 'text-green-600' }
    if (category.posts_today >= 10) return { label: 'Active', color: 'text-blue-600' }
    if (category.posts_today >= 5) return { label: 'Moderate', color: 'text-orange-600' }
    return { label: 'Quiet', color: 'text-gray-600' }
  }

  const activityLevel = getActivityLevel()

  return (
    <div
      onClick={handleClick}
      className={`bg-gradient-to-br ${backgroundGradient} rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 border-2 border-transparent ${borderColor} cursor-pointer group`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        {/* Icon */}
        <div
          className={`w-16 h-16 bg-gradient-to-br ${gradientClasses} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="w-8 h-8 text-white" />
        </div>

        {/* Badges */}
        <div className="flex flex-col gap-2 items-end">
          {category.is_hot && (
            <Badge className="bg-orange-500 text-white border-0 shadow-md">
              <Flame className="w-3 h-3 mr-1" />
              Hot
            </Badge>
          )}
          {category.is_new && (
            <Badge className="bg-green-500 text-white border-0 shadow-md">
              <Sparkles className="w-3 h-3 mr-1" />
              New
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3">
        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
          {category.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 min-h-[40px]">{category.description}</p>

        {/* Stats Row */}
        <div className="flex items-center justify-between text-sm text-gray-600 pt-2 border-t border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5" title="Total members">
              <Users className="w-4 h-4 text-gray-900" />
              <span className="font-medium text-gray-900">{category.member_count.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5" title="Total posts">
              <MessageSquare className="w-4 h-4 text-gray-900" />
              <span className="font-medium text-gray-900">{category.post_count.toLocaleString()}</span>
            </div>
          </div>

          {/* Activity Badge */}
          {activityLevel && (
            <div className="flex items-center gap-1">
              <TrendingUp className={`w-4 h-4 ${activityLevel.color}`} />
              <span className={`text-xs font-medium ${activityLevel.color}`}>{activityLevel.label}</span>
            </div>
          )}
        </div>

        {/* Posts Today */}
        {category.posts_today !== undefined && category.posts_today > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1.5 text-blue-600">
              <TrendingUp className="w-4 h-4" />
              <span className="font-semibold">{category.posts_today}</span>
              <span className="text-gray-600">post{category.posts_today !== 1 ? 's' : ''} today</span>
            </div>
          </div>
        )}

        {/* Last Post */}
        {category.last_post_at && (
          <p className="text-xs text-gray-900">
            Last post <span className="font-medium text-gray-700">{formatRelativeTime(category.last_post_at)}</span>
          </p>
        )}

        {/* View Forum Button */}
        <Button
          onClick={handleClick}
          className={`w-full mt-4 bg-gradient-to-r ${gradientClasses} text-white hover:opacity-90 transition-opacity group-hover:shadow-lg`}
        >
          <span>View Forum</span>
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>

      {/* Trending Indicator (if trending_score is high) */}
      {category.trending_score && category.trending_score > 80 && (
        <div className="absolute top-3 left-3 flex items-center gap-1 bg-orange-500/90 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg">
          <TrendingUp className="w-3 h-3" />
          <span>Trending</span>
        </div>
      )}
    </div>
  )
}

// Default export with common forum categories
export const DEFAULT_FORUM_CATEGORIES: ForumCategory[] = [
  {
    id: '1',
    name: 'Mental Health Support',
    description: 'Share experiences, seek advice, and find support for mental health challenges.',
    icon: MessageSquare,
    color: 'blue',
    post_count: 1247,
    member_count: 892,
    posts_today: 23,
    is_hot: true,
    last_post_at: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
  },
  {
    id: '2',
    name: 'LGBTQ+ Community',
    description: 'A safe space for LGBTQ+ individuals to connect, share, and support each other.',
    icon: Users,
    color: 'purple',
    post_count: 856,
    member_count: 654,
    posts_today: 18,
    is_hot: true,
    last_post_at: new Date(Date.now() - 15 * 60 * 1000),
  },
  {
    id: '3',
    name: 'Disability Support',
    description: 'Connect with others navigating life with disabilities and share resources.',
    icon: Users,
    color: 'green',
    post_count: 423,
    member_count: 312,
    posts_today: 7,
    last_post_at: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: '4',
    name: 'Addiction Recovery',
    description: 'Support and encouragement for those on the journey to recovery.',
    icon: TrendingUp,
    color: 'orange',
    post_count: 678,
    member_count: 445,
    posts_today: 12,
    last_post_at: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: '5',
    name: 'Grief & Loss',
    description: 'A compassionate community for those experiencing loss and grief.',
    icon: MessageSquare,
    color: 'indigo',
    post_count: 534,
    member_count: 398,
    posts_today: 9,
    last_post_at: new Date(Date.now() - 45 * 60 * 1000),
  },
  {
    id: '6',
    name: 'Parenting Support',
    description: 'Share parenting challenges, tips, and celebrate victories together.',
    icon: Users,
    color: 'pink',
    post_count: 912,
    member_count: 723,
    posts_today: 15,
    is_new: true,
    last_post_at: new Date(Date.now() - 10 * 60 * 1000),
  },
]
