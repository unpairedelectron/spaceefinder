'use client'

import React, { useState, useEffect } from 'react'
import { Search, Filter, Globe, Lock, Calendar, Users, TrendingUp, Plus, X } from 'lucide-react'
import { SupportGroupCard } from './SupportGroupCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export interface SupportGroup {
  id: string
  name: string
  description: string
  type: 'private' | 'public'
  category: string
  member_count: number
  max_members?: number
  facilitator_name?: string
  facilitator_id?: string
  meeting_schedule?: string
  cover_image?: string
  tags: string[]
  next_meeting?: Date | string
  is_member?: boolean
  is_hot?: boolean
  is_new?: boolean
  created_at?: Date | string
}

interface SupportGroupListProps {
  groups?: SupportGroup[]
  currentUserId?: string
  onJoinGroup?: (groupId: string) => Promise<void>
  onLeaveGroup?: (groupId: string) => Promise<void>
  onCreateGroup?: () => void
}

const CATEGORIES = [
  { id: 'all', label: 'All Categories', icon: Filter },
  { id: 'mental-health', label: 'Mental Health', icon: TrendingUp },
  { id: 'lgbtq', label: 'LGBTQ+', icon: Users },
  { id: 'disability', label: 'Disability', icon: Users },
  { id: 'addiction', label: 'Addiction', icon: TrendingUp },
  { id: 'grief', label: 'Grief & Loss', icon: Users },
  { id: 'parenting', label: 'Parenting', icon: Users },
  { id: 'wellness', label: 'Wellness', icon: TrendingUp },
]

const SCHEDULE_FILTERS = [
  { id: 'all', label: 'Any Time' },
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
  { id: 'weekend', label: 'Weekend' },
]

const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-2xl shadow-md overflow-hidden animate-pulse">
    <div className="h-48 bg-gray-200" />
    <div className="p-5 space-y-3">
      <div className="h-6 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-full" />
      <div className="h-4 bg-gray-200 rounded w-5/6" />
      <div className="flex gap-2">
        <div className="h-6 bg-gray-200 rounded-full w-20" />
        <div className="h-6 bg-gray-200 rounded-full w-24" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 bg-gray-200 rounded-full" />
        <div className="h-8 w-8 bg-gray-200 rounded-full" />
        <div className="h-8 w-8 bg-gray-200 rounded-full" />
      </div>
      <div className="h-10 bg-gray-200 rounded-lg w-full" />
    </div>
  </div>
)

export const SupportGroupList: React.FC<SupportGroupListProps> = ({
  groups: initialGroups = [],
  currentUserId,
  onJoinGroup,
  onLeaveGroup,
  onCreateGroup,
}) => {
  const [groups, setGroups] = useState<SupportGroup[]>(initialGroups)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedType, setSelectedType] = useState<'all' | 'public' | 'private'>('all')
  const [selectedSchedule, setSelectedSchedule] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true)
      try {
        // TODO: Replace with actual API call
        const response = await fetch('/api/support-groups')
        if (response.ok) {
          const data = await response.json()
          setGroups(data.groups || [])
        }
      } catch (error) {
        console.error('Error fetching groups:', error)
      } finally {
        setLoading(false)
      }
    }

    if (initialGroups.length === 0) {
      fetchGroups()
    }
  }, [initialGroups.length])

  // Filter groups
  const filteredGroups = groups.filter((group) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        group.name.toLowerCase().includes(query) ||
        group.description.toLowerCase().includes(query) ||
        group.tags.some((tag) => tag.toLowerCase().includes(query))
      if (!matchesSearch) return false
    }

    // Category filter
    if (selectedCategory !== 'all' && group.category !== selectedCategory) {
      return false
    }

    // Type filter
    if (selectedType !== 'all' && group.type !== selectedType) {
      return false
    }

    // Schedule filter (simplified - would need proper time parsing in production)
    if (selectedSchedule !== 'all' && group.meeting_schedule) {
      const schedule = group.meeting_schedule.toLowerCase()
      if (!schedule.includes(selectedSchedule)) {
        return false
      }
    }

    return true
  })

  const handleJoinGroup = async (groupId: string) => {
    if (onJoinGroup) {
      await onJoinGroup(groupId)
      // Update local state
      setGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, is_member: true, member_count: g.member_count + 1 } : g))
      )
    }
  }

  const handleLeaveGroup = async (groupId: string) => {
    if (onLeaveGroup) {
      await onLeaveGroup(groupId)
      // Update local state
      setGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, is_member: false, member_count: Math.max(0, g.member_count - 1) } : g))
      )
    }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedType('all')
    setSelectedSchedule('all')
  }

  const hasActiveFilters = searchQuery || selectedCategory !== 'all' || selectedType !== 'all' || selectedSchedule !== 'all'

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl p-8 text-white">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold mb-3">Support Groups</h1>
          <p className="text-lg text-blue-50">
            Join supportive communities where you can share experiences, receive encouragement, and find understanding
            in a safe space.
          </p>
          <div className="mt-6 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span>{groups.length} Groups</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span>{groups.filter((g) => g.type === 'public').length} Public</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              <span>{groups.filter((g) => g.type === 'private').length} Private</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Create */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search support groups by name, description, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        {onCreateGroup && (
          <Button onClick={onCreateGroup} className="whitespace-nowrap">
            <Plus className="w-4 h-4 mr-2" />
            Create Group
          </Button>
        )}
      </div>

      {/* Filters Toggle */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
        >
          <Filter className="w-5 h-5" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">Active</span>
          )}
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <X className="w-4 h-4" />
            Clear filters
          </button>
        )}
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl shadow-md p-6 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
          {/* Category Filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Category</h3>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                      selectedCategory === category.id
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{category.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Type Filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Group Type</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedType('all')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                  selectedType === 'all'
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">All Groups</span>
              </button>
              <button
                onClick={() => setSelectedType('public')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                  selectedType === 'public'
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium">Public</span>
              </button>
              <button
                onClick={() => setSelectedType('private')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                  selectedType === 'private'
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span className="text-sm font-medium">Private</span>
              </button>
            </div>
          </div>

          {/* Schedule Filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Meeting Schedule</h3>
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_FILTERS.map((schedule) => (
                <button
                  key={schedule.id}
                  onClick={() => setSelectedSchedule(schedule.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${
                    selectedSchedule === schedule.id
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">{schedule.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Showing <span className="font-semibold text-gray-900">{filteredGroups.length}</span> group
          {filteredGroups.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Groups Grid */}
      {!loading && filteredGroups.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((group) => (
            <SupportGroupCard
              key={group.id}
              group={group}
              currentUserId={currentUserId}
              onJoin={handleJoinGroup}
              onLeave={handleLeaveGroup}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredGroups.length === 0 && (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-gray-900" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No support groups found</h3>
          <p className="text-gray-600 mb-6">
            {hasActiveFilters
              ? 'Try adjusting your filters to see more results.'
              : 'Be the first to create a support group!'}
          </p>
          {hasActiveFilters ? (
            <Button onClick={clearFilters} variant="outline">
              Clear Filters
            </Button>
          ) : (
            onCreateGroup && (
              <Button onClick={onCreateGroup}>
                <Plus className="w-4 h-4 mr-2" />
                Create Support Group
              </Button>
            )
          )}
        </div>
      )}
    </div>
  )
}
