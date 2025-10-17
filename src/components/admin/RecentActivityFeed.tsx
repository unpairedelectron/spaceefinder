'use client'

import React from 'react'
import { Activity, User, Search, Calendar, Video, MessageSquare, AlertTriangle, FileText, Clock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export interface AnalyticsEvent {
  id: string
  event_type: string
  user_id?: string
  session_id?: string
  metadata?: Record<string, any>
  created_at: string
}

interface RecentActivityFeedProps {
  events: AnalyticsEvent[]
  loading?: boolean
  maxItems?: number
  onEventClick?: (event: AnalyticsEvent) => void
}

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({
  events,
  loading = false,
  maxItems = 10,
  onEventClick,
}) => {
  const formatEventType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const getEventIcon = (type: string) => {
    const lowerType = type.toLowerCase()
    if (lowerType.includes('search')) return Search
    if (lowerType.includes('booking') || lowerType.includes('appointment')) return Calendar
    if (lowerType.includes('session') || lowerType.includes('video') || lowerType.includes('call')) return Video
    if (lowerType.includes('post') || lowerType.includes('comment') || lowerType.includes('message')) return MessageSquare
    if (lowerType.includes('user') || lowerType.includes('login') || lowerType.includes('signup')) return User
    if (lowerType.includes('crisis') || lowerType.includes('alert') || lowerType.includes('emergency')) return AlertTriangle
    return Activity
  }

  const getEventColor = (type: string) => {
    const lowerType = type.toLowerCase()
    if (lowerType.includes('search')) return 'bg-purple-100 text-purple-700 border-purple-300'
    if (lowerType.includes('booking') || lowerType.includes('appointment')) return 'bg-green-100 text-green-700 border-green-300'
    if (lowerType.includes('session') || lowerType.includes('video')) return 'bg-blue-100 text-blue-700 border-blue-300'
    if (lowerType.includes('post') || lowerType.includes('comment')) return 'bg-indigo-100 text-indigo-700 border-indigo-300'
    if (lowerType.includes('user') || lowerType.includes('login')) return 'bg-cyan-100 text-cyan-700 border-cyan-300'
    if (lowerType.includes('crisis') || lowerType.includes('alert')) return 'bg-red-100 text-red-700 border-red-300'
    return 'bg-gray-100 text-gray-700 border-gray-300'
  }

  const getTimeAgo = (timestamp: string) => {
    const now = new Date()
    const eventTime = new Date(timestamp)
    const seconds = Math.floor((now.getTime() - eventTime.getTime()) / 1000)

    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
    return eventTime.toLocaleDateString()
  }

  const formatMetadata = (metadata?: Record<string, any>) => {
    if (!metadata) return null
    const entries = Object.entries(metadata).slice(0, 3)
    if (entries.length === 0) return null
    
    return entries.map(([key, value]) => {
      const displayValue = typeof value === 'object' ? JSON.stringify(value) : String(value)
      return `${key}: ${displayValue}`
    }).join(' • ')
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start gap-3 p-3 border rounded-lg animate-pulse">
                <div className="w-8 h-8 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-gray-200 rounded" />
                  <div className="h-3 w-48 bg-gray-200 rounded" />
                </div>
                <div className="h-3 w-16 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!events || events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest platform events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-900 mx-auto mb-3" />
            <p className="text-gray-600">No recent activity</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription className="text-white/80">
                Latest platform events
              </CardDescription>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-white/30">
            {events.length} events
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="space-y-2">
          {events.slice(0, maxItems).map((event, index) => {
            const IconComponent = getEventIcon(event.event_type)
            const eventColor = getEventColor(event.event_type)
            const metadata = formatMetadata(event.metadata)

            return (
              <div
                key={event.id}
                onClick={() => onEventClick?.(event)}
                className={`flex items-start gap-3 p-3 border-2 rounded-xl transition-all duration-200 ${
                  onEventClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
                } ${index === 0 ? 'border-green-200 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
              >
                {/* Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border-2 ${eventColor}`}>
                  <IconComponent className="w-5 h-5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <Badge variant="outline" className={`text-xs font-semibold ${eventColor} border-2`}>
                      {formatEventType(event.event_type)}
                    </Badge>
                    {index === 0 && (
                      <span className="text-xs font-semibold text-green-600 animate-pulse">NEW</span>
                    )}
                  </div>

                  {/* Metadata */}
                  {metadata && (
                    <p className="text-sm text-gray-700 truncate mb-1" title={metadata}>
                      {metadata}
                    </p>
                  )}

                  {/* User/Session Info */}
                  <div className="flex items-center gap-3 text-xs text-gray-900">
                    {event.user_id && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {event.user_id.substring(0, 8)}...
                      </span>
                    )}
                    {event.session_id && (
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        Session: {event.session_id.substring(0, 8)}...
                      </span>
                    )}
                  </div>
                </div>

                {/* Timestamp */}
                <div className="flex items-center gap-1 text-xs text-gray-900 flex-shrink-0">
                  <Clock className="w-3 h-3" />
                  <span>{getTimeAgo(event.created_at)}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Event Type Summary */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Event Breakdown</h4>
          <div className="flex flex-wrap gap-2">
            {getEventTypeSummary(events).map(({ type, count, color }) => (
              <div
                key={type}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 ${color}`}
              >
                <span className="text-xs font-medium">{type}</span>
                <span className="text-xs font-bold">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Activity Timeline</h4>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
            
            {/* Timeline events (last 5) */}
            <div className="space-y-4">
              {events.slice(0, 5).map((event, index) => {
                const IconComponent = getEventIcon(event.event_type)
                const eventColor = getEventColor(event.event_type)
                
                return (
                  <div key={event.id} className="relative pl-10">
                    <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border-2 ${eventColor}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900">
                          {formatEventType(event.event_type)}
                        </span>
                        <span className="text-xs text-gray-900">
                          {new Date(event.created_at).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {event.metadata && (
                        <p className="text-xs text-gray-600 truncate">
                          {formatMetadata(event.metadata)}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Helper to get event type summary
const getEventTypeSummary = (events: AnalyticsEvent[]) => {
  const summary = events.reduce((acc, event) => {
    const type = event.event_type.split('_')[0]
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const colorMap: Record<string, string> = {
    search: 'bg-purple-100 text-purple-700 border-purple-300',
    booking: 'bg-green-100 text-green-700 border-green-300',
    session: 'bg-blue-100 text-blue-700 border-blue-300',
    user: 'bg-cyan-100 text-cyan-700 border-cyan-300',
    post: 'bg-indigo-100 text-indigo-700 border-indigo-300',
    crisis: 'bg-red-100 text-red-700 border-red-300',
  }

  return Object.entries(summary)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([type, count]) => ({
      type: type.charAt(0).toUpperCase() + type.slice(1),
      count,
      color: colorMap[type] || 'bg-gray-100 text-gray-700 border-gray-300',
    }))
}
