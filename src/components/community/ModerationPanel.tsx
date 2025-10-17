'use client'

import React, { useState } from 'react'
import {
  Shield,
  Flag,
  Users,
  FileText,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Ban,
  Clock,
  Filter,
  Download,
  MoreHorizontal,
  Trash2,
  Eye,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface Report {
  id: string
  reporter_id: string
  reporter_name: string
  reported_user_id?: string
  reported_user_name?: string
  content_type: 'post' | 'reply' | 'comment' | 'user'
  content_id?: string
  content_preview?: string
  reason: string
  status: 'pending' | 'resolved' | 'dismissed'
  created_at: Date | string
  resolved_at?: Date | string
  resolved_by?: string
  severity: 'low' | 'medium' | 'high'
}

export interface FlaggedUser {
  id: string
  user_id: string
  username: string
  avatar_url?: string
  warning_count: number
  ban_status: 'none' | 'temporary' | 'permanent'
  ban_expires_at?: Date | string
  flags: Array<{ reason: string; date: Date | string }>
}

export interface FlaggedContent {
  id: string
  content_type: 'post' | 'reply'
  content_id: string
  content_preview: string
  author_id: string
  author_name: string
  flag_count: number
  flag_reasons: string[]
  created_at: Date | string
}

export interface ActivityLogEntry {
  id: string
  moderator_id: string
  moderator_name: string
  action_type: 'approve' | 'remove' | 'warn' | 'ban' | 'unban' | 'edit'
  target_type: 'post' | 'reply' | 'user' | 'comment'
  target_id: string
  details: string
  created_at: Date | string
}

interface ModerationPanelProps {
  reports: Report[]
  flaggedUsers: FlaggedUser[]
  flaggedContent: FlaggedContent[]
  activityLog: ActivityLogEntry[]
  onApproveReport?: (reportId: string) => Promise<void>
  onRemoveContent?: (reportId: string, contentType: string, contentId: string) => Promise<void>
  onBanUser?: (userId: string, duration?: number) => Promise<void>
  onWarnUser?: (userId: string) => Promise<void>
  onDismissReport?: (reportId: string) => Promise<void>
  onRemoveFlaggedContent?: (contentId: string) => Promise<void>
  onExportLog?: () => void
}

type Tab = 'reports' | 'users' | 'content' | 'log'

const formatRelativeTime = (date: Date | string): string => {
  const now = new Date()
  const then = typeof date === 'string' ? new Date(date) : date
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return then.toLocaleDateString()
}

const getSeverityColor = (severity: Report['severity']) => {
  switch (severity) {
    case 'high':
      return 'bg-red-100 text-red-700 border-red-300'
    case 'medium':
      return 'bg-orange-100 text-orange-700 border-orange-300'
    case 'low':
      return 'bg-yellow-100 text-yellow-700 border-yellow-300'
  }
}

const getStatusColor = (status: Report['status']) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-700 border-yellow-300'
    case 'resolved':
      return 'bg-green-100 text-green-700 border-green-300'
    case 'dismissed':
      return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

export const ModerationPanel: React.FC<ModerationPanelProps> = ({
  reports,
  flaggedUsers,
  flaggedContent,
  activityLog,
  onApproveReport,
  onRemoveContent,
  onBanUser,
  onWarnUser,
  onDismissReport,
  onRemoveFlaggedContent,
  onExportLog,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('reports')
  const [reportFilter, setReportFilter] = useState<'all' | Report['status']>('all')
  const [selectedContent, setSelectedContent] = useState<Set<string>>(new Set())
  const [processingId, setProcessingId] = useState<string | null>(null)

  const pendingReports = reports.filter((r) => r.status === 'pending').length

  const filteredReports =
    reportFilter === 'all' ? reports : reports.filter((r) => r.status === reportFilter)

  const handleAction = async (action: () => Promise<void>, id: string) => {
    setProcessingId(id)
    try {
      await action()
    } catch (error) {
      console.error('Action failed:', error)
    } finally {
      setProcessingId(null)
    }
  }

  const toggleContentSelection = (contentId: string) => {
    const newSelection = new Set(selectedContent)
    if (newSelection.has(contentId)) {
      newSelection.delete(contentId)
    } else {
      newSelection.add(contentId)
    }
    setSelectedContent(newSelection)
  }

  const handleBulkRemove = async () => {
    if (!onRemoveFlaggedContent || !confirm(`Remove ${selectedContent.size} items?`)) return

    for (const contentId of selectedContent) {
      await onRemoveFlaggedContent(contentId)
    }
    setSelectedContent(new Set())
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Moderation Panel</h2>
            <p className="text-blue-100 text-sm">Manage reports, users, and content</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex gap-1 px-6">
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors relative ${
              activeTab === 'reports'
                ? 'text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Reports</span>
            {pendingReports > 0 && (
              <Badge className="bg-red-500 text-white border-0 ml-1">{pendingReports}</Badge>
            )}
            {activeTab === 'reports' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors relative ${
              activeTab === 'users'
                ? 'text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Flagged Users</span>
            {activeTab === 'users' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors relative ${
              activeTab === 'content'
                ? 'text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Flagged Content</span>
            {activeTab === 'content' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('log')}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm transition-colors relative ${
              activeTab === 'log'
                ? 'text-blue-600 bg-white'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Activity Log</span>
            {activeTab === 'log' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {/* Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-900" />
              <div className="flex gap-2">
                {(['all', 'pending', 'resolved', 'dismissed'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setReportFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      reportFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Report Cards */}
            <div className="space-y-3">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className={`${getSeverityColor(report.severity)} border`}>
                        {report.severity.toUpperCase()}
                      </Badge>
                      <Badge className={`${getStatusColor(report.status)} border`}>
                        {report.status}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-900">{formatRelativeTime(report.created_at)}</span>
                  </div>

                  <div className="space-y-2 mb-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-gray-900">Reporter:</span> {report.reporter_name}
                    </p>
                    {report.reported_user_name && (
                      <p className="text-sm text-gray-600">
                        <span className="font-medium text-gray-900">Reported User:</span> {report.reported_user_name}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-gray-900">Reason:</span> {report.reason}
                    </p>
                    {report.content_preview && (
                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                        <p className="text-sm text-gray-700 line-clamp-3">{report.content_preview}</p>
                      </div>
                    )}
                  </div>

                  {report.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAction(() => onApproveReport?.(report.id) || Promise.resolve(), report.id)}
                        disabled={processingId === report.id}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approve
                      </Button>
                      <Button
                        onClick={() =>
                          handleAction(
                            () =>
                              onRemoveContent?.(report.id, report.content_type, report.content_id || '') ||
                              Promise.resolve(),
                            report.id
                          )
                        }
                        disabled={processingId === report.id}
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Remove
                      </Button>
                      {report.reported_user_id && (
                        <Button
                          onClick={() =>
                            handleAction(() => onBanUser?.(report.reported_user_id!) || Promise.resolve(), report.id)
                          }
                          disabled={processingId === report.id}
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-300 hover:bg-red-50"
                        >
                          <Ban className="w-3 h-3 mr-1" />
                          Ban User
                        </Button>
                      )}
                      <Button
                        onClick={() => handleAction(() => onDismissReport?.(report.id) || Promise.resolve(), report.id)}
                        disabled={processingId === report.id}
                        size="sm"
                        variant="outline"
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {filteredReports.length === 0 && (
                <div className="text-center py-12">
                  <Flag className="w-12 h-12 text-gray-900 mx-auto mb-3" />
                  <p className="text-gray-600">No reports found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Flagged Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-3">
            {flaggedUsers.map((user) => (
              <div
                key={user.id}
                className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.username} className="w-full h-full rounded-full" />
                      ) : (
                        user.username[0].toUpperCase()
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{user.username}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="bg-orange-100 text-orange-700 border-orange-300">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          {user.warning_count} warning{user.warning_count !== 1 ? 's' : ''}
                        </Badge>
                        {user.ban_status !== 'none' && (
                          <Badge className="bg-red-100 text-red-700 border-red-300">
                            <Ban className="w-3 h-3 mr-1" />
                            {user.ban_status === 'permanent' ? 'Banned' : 'Temp Ban'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {user.ban_status === 'none' && (
                      <>
                        <Button
                          onClick={() => onWarnUser?.(user.user_id)}
                          size="sm"
                          variant="outline"
                          className="text-orange-600 border-orange-300 hover:bg-orange-50"
                        >
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Warn
                        </Button>
                        <Button
                          onClick={() => onBanUser?.(user.user_id, 7)}
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-300 hover:bg-red-50"
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          Temp Ban
                        </Button>
                        <Button
                          onClick={() => onBanUser?.(user.user_id)}
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <Ban className="w-3 h-3 mr-1" />
                          Ban
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {user.flags.length > 0 && (
                  <div className="mt-3 pl-15 space-y-1">
                    {user.flags.slice(0, 3).map((flag, index) => (
                      <p key={index} className="text-sm text-gray-600">
                        • {flag.reason} ({formatRelativeTime(flag.date)})
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {flaggedUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-900 mx-auto mb-3" />
                <p className="text-gray-600">No flagged users</p>
              </div>
            )}
          </div>
        )}

        {/* Flagged Content Tab */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            {selectedContent.size > 0 && (
              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-3 border border-blue-200">
                <span className="text-sm font-medium text-blue-900">
                  {selectedContent.size} item{selectedContent.size !== 1 ? 's' : ''} selected
                </span>
                <Button onClick={handleBulkRemove} size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                  <Trash2 className="w-3 h-3 mr-1" />
                  Remove Selected
                </Button>
              </div>
            )}

            <div className="space-y-3">
              {flaggedContent.map((content) => (
                <div
                  key={content.id}
                  className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedContent.has(content.content_id)}
                      onChange={() => toggleContentSelection(content.content_id)}
                      className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-red-100 text-red-700 border-red-300">
                            <Flag className="w-3 h-3 mr-1" />
                            {content.flag_count} flag{content.flag_count !== 1 ? 's' : ''}
                          </Badge>
                          <span className="text-xs text-gray-900 capitalize">{content.content_type}</span>
                        </div>
                        <span className="text-xs text-gray-900">{formatRelativeTime(content.created_at)}</span>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium text-gray-900">Author:</span> {content.author_name}
                      </p>

                      <div className="bg-white rounded-lg p-3 border border-gray-200 mb-3">
                        <p className="text-sm text-gray-700 line-clamp-3">{content.content_preview}</p>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {content.flag_reasons.map((reason, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded text-xs bg-orange-100 text-orange-700"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => onRemoveFlaggedContent?.(content.content_id)}
                          size="sm"
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Remove
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="w-3 h-3 mr-1" />
                          View Full
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {flaggedContent.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-900 mx-auto mb-3" />
                  <p className="text-gray-600">No flagged content</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Activity Log Tab */}
        {activeTab === 'log' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={onExportLog} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>

            <div className="space-y-2">
              {activityLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 bg-gray-50 rounded-lg p-3 border border-gray-200"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      entry.action_type === 'approve'
                        ? 'bg-green-100 text-green-600'
                        : entry.action_type === 'remove'
                        ? 'bg-red-100 text-red-600'
                        : entry.action_type === 'warn'
                        ? 'bg-orange-100 text-orange-600'
                        : entry.action_type === 'ban'
                        ? 'bg-red-100 text-red-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}
                  >
                    {entry.action_type === 'approve' && <CheckCircle className="w-4 h-4" />}
                    {entry.action_type === 'remove' && <Trash2 className="w-4 h-4" />}
                    {entry.action_type === 'warn' && <AlertTriangle className="w-4 h-4" />}
                    {entry.action_type === 'ban' && <Ban className="w-4 h-4" />}
                    {entry.action_type === 'edit' && <FileText className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{entry.moderator_name}</span> {entry.details}
                    </p>
                    <p className="text-xs text-gray-900 mt-1">{formatRelativeTime(entry.created_at)}</p>
                  </div>
                </div>
              ))}

              {activityLog.length === 0 && (
                <div className="text-center py-12">
                  <Activity className="w-12 h-12 text-gray-900 mx-auto mb-3" />
                  <p className="text-gray-600">No activity yet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
