'use client'

import React, { useState } from 'react'
import {
  Users,
  Search,
  LayoutGrid,
  LayoutList,
  ChevronDown,
  MessageCircle,
  Trash2,
  Shield,
  ShieldCheck,
  User,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface GroupMember {
  id: string
  user_id: string
  username: string
  display_name?: string
  avatar_url?: string
  role: 'admin' | 'moderator' | 'member'
  joined_at: Date | string
  last_active?: Date | string
  is_online?: boolean
  bio?: string
}

interface GroupMembersListProps {
  groupId: string
  members: GroupMember[]
  currentUserId?: string
  canModerate?: boolean
  onMessage?: (userId: string) => void
  onRemoveMember?: (userId: string) => Promise<void>
  onChangeRole?: (userId: string, newRole: GroupMember['role']) => Promise<void>
}

type ViewMode = 'grid' | 'list'
type SortBy = 'alphabetical' | 'role' | 'joined' | 'active'
type RoleFilter = 'all' | 'admin' | 'moderator' | 'member'

const ITEMS_PER_PAGE = 24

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
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
  return then.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

const getRoleColor = (role: GroupMember['role']) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-100 text-purple-700 border-purple-300'
    case 'moderator':
      return 'bg-blue-100 text-blue-700 border-blue-300'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

const getRoleIcon = (role: GroupMember['role']) => {
  switch (role) {
    case 'admin':
      return ShieldCheck
    case 'moderator':
      return Shield
    default:
      return User
  }
}

export const GroupMembersList: React.FC<GroupMembersListProps> = ({
  groupId,
  members,
  currentUserId,
  canModerate = false,
  onMessage,
  onRemoveMember,
  onChangeRole,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortBy, setSortBy] = useState<SortBy>('alphabetical')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [onlineOnly, setOnlineOnly] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [removingId, setRemovingId] = useState<string | null>(null)

  // Filter and sort members
  const filteredMembers = members
    .filter((member) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          member.username.toLowerCase().includes(query) ||
          member.display_name?.toLowerCase().includes(query) ||
          member.bio?.toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      // Role filter
      if (roleFilter !== 'all' && member.role !== roleFilter) {
        return false
      }

      // Online filter
      if (onlineOnly && !member.is_online) {
        return false
      }

      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return (a.display_name || a.username).localeCompare(b.display_name || b.username)
        case 'role': {
          const roleOrder = { admin: 0, moderator: 1, member: 2 }
          return roleOrder[a.role] - roleOrder[b.role]
        }
        case 'joined': {
          const dateA = new Date(a.joined_at).getTime()
          const dateB = new Date(b.joined_at).getTime()
          return dateB - dateA // Newest first
        }
        case 'active': {
          if (!a.last_active) return 1
          if (!b.last_active) return -1
          const dateA = new Date(a.last_active).getTime()
          const dateB = new Date(b.last_active).getTime()
          return dateB - dateA // Most recent first
        }
        default:
          return 0
      }
    })

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handleRemove = async (userId: string) => {
    if (!onRemoveMember || !confirm('Are you sure you want to remove this member?')) return

    setRemovingId(userId)
    try {
      await onRemoveMember(userId)
    } catch (error) {
      console.error('Error removing member:', error)
    } finally {
      setRemovingId(null)
    }
  }

  const MemberCard: React.FC<{ member: GroupMember }> = ({ member }) => {
    const RoleIcon = getRoleIcon(member.role)
    const isCurrentUser = member.user_id === currentUserId

    return (
      <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all p-4 border border-gray-200">
        <div className="flex flex-col items-center text-center space-y-3">
          {/* Avatar */}
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
              {member.avatar_url ? (
                <img src={member.avatar_url} alt={member.username} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span>{(member.display_name || member.username)[0].toUpperCase()}</span>
              )}
            </div>
            {member.is_online && (
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full animate-pulse" />
            )}
          </div>

          {/* Name */}
          <div className="space-y-1">
            <h4 className="font-semibold text-gray-900">{member.display_name || member.username}</h4>
            {member.display_name && <p className="text-xs text-gray-900">@{member.username}</p>}
          </div>

          {/* Role Badge */}
          <Badge className={`${getRoleColor(member.role)} border flex items-center gap-1`}>
            <RoleIcon className="w-3 h-3" />
            {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
          </Badge>

          {/* Join Date */}
          <p className="text-xs text-gray-900">Joined {formatRelativeTime(member.joined_at)}</p>

          {/* Last Active */}
          {member.last_active && (
            <p className="text-xs text-gray-900">Active {formatRelativeTime(member.last_active)}</p>
          )}

          {/* Bio */}
          {member.bio && <p className="text-xs text-gray-600 line-clamp-2 mt-2">{member.bio}</p>}

          {/* Actions */}
          <div className="flex gap-2 w-full pt-2">
            {!isCurrentUser && onMessage && (
              <Button onClick={() => onMessage(member.user_id)} size="sm" variant="outline" className="flex-1">
                <MessageCircle className="w-3 h-3 mr-1" />
                Message
              </Button>
            )}
            {canModerate && !isCurrentUser && onRemoveMember && (
              <Button
                onClick={() => handleRemove(member.user_id)}
                size="sm"
                variant="outline"
                className="text-red-600 border-red-300 hover:bg-red-50"
                disabled={removingId === member.user_id}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const MemberRow: React.FC<{ member: GroupMember }> = ({ member }) => {
    const RoleIcon = getRoleIcon(member.role)
    const isCurrentUser = member.user_id === currentUserId

    return (
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all p-4 border border-gray-200 flex items-center gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold">
            {member.avatar_url ? (
              <img src={member.avatar_url} alt={member.username} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span>{(member.display_name || member.username)[0].toUpperCase()}</span>
            )}
          </div>
          {member.is_online && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full animate-pulse" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 truncate">{member.display_name || member.username}</h4>
            <Badge className={`${getRoleColor(member.role)} border flex items-center gap-1 text-xs`}>
              <RoleIcon className="w-3 h-3" />
              {member.role}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-900">
            <span>Joined {formatRelativeTime(member.joined_at)}</span>
            {member.last_active && <span>• Active {formatRelativeTime(member.last_active)}</span>}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-shrink-0">
          {!isCurrentUser && onMessage && (
            <Button onClick={() => onMessage(member.user_id)} size="sm" variant="outline">
              <MessageCircle className="w-4 h-4" />
            </Button>
          )}
          {canModerate && !isCurrentUser && onRemoveMember && (
            <Button
              onClick={() => handleRemove(member.user_id)}
              size="sm"
              variant="outline"
              className="text-red-600 border-red-300 hover:bg-red-50"
              disabled={removingId === member.user_id}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{filteredMembers.length} Members</h2>
            <p className="text-sm text-gray-600">
              {members.filter((m) => m.is_online).length} online
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-md transition-colors ${
              viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-md transition-colors ${
              viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:text-gray-900'
            }`}
            aria-label="List view"
          >
            <LayoutList className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4 space-y-4">
        {/* Search */}
        <Input
          icon={Search}
          placeholder="Search members by name or username..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setCurrentPage(1)
          }}
        />

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-4">
          {/* Sort */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 rounded-lg border-2 border-gray-300 text-sm font-medium text-gray-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <option value="alphabetical">Alphabetical</option>
              <option value="role">Role</option>
              <option value="joined">Join Date</option>
              <option value="active">Last Active</option>
            </select>
          </div>

          {/* Role Filter */}
          <div className="flex gap-2">
            {(['all', 'admin', 'moderator', 'member'] as const).map((role) => (
              <button
                key={role}
                onClick={() => {
                  setRoleFilter(role)
                  setCurrentPage(1)
                }}
                className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                  roleFilter === role
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                {role === 'all' ? 'All Roles' : role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>

          {/* Online Filter */}
          <button
            onClick={() => {
              setOnlineOnly(!onlineOnly)
              setCurrentPage(1)
            }}
            className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
              onlineOnly
                ? 'bg-green-600 border-green-600 text-white shadow-md'
                : 'bg-white border-gray-300 text-gray-700 hover:border-green-400 hover:bg-green-50'
            }`}
          >
            Online Only
          </button>
        </div>
      </div>

      {/* Members Display */}
      {paginatedMembers.length > 0 ? (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginatedMembers.map((member) => (
                <MemberCard key={member.id} member={member} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedMembers.map((member) => (
                <MemberRow key={member.id} member={member} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-xl shadow-md p-4">
              <p className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredMembers.length)} of{' '}
                {filteredMembers.length} members
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  variant="outline"
                  size="sm"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Show first page, last page, current page, and pages around current
                      return (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      )
                    })
                    .map((page, index, array) => (
                      <React.Fragment key={page}>
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-2 text-gray-900">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 rounded-lg font-medium transition-colors ${
                            currentPage === page
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}
                </div>
                <Button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  variant="outline"
                  size="sm"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-gray-900" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No members found</h3>
          <p className="text-gray-600">Try adjusting your filters to see more members.</p>
        </div>
      )}
    </div>
  )
}
