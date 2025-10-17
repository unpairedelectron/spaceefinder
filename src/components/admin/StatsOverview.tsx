'use client'

import React from 'react'
import { TrendingUp, TrendingDown, Users, Search, Calendar, Video, MessageSquare, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export interface MetricCard {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ReactNode
  trend?: 'up' | 'down' | 'neutral'
  color?: string
}

interface StatsOverviewProps {
  metrics: MetricCard[]
  loading?: boolean
}

const METRIC_ICONS = {
  users: Users,
  search: Search,
  calendar: Calendar,
  video: Video,
  message: MessageSquare,
  alert: AlertTriangle,
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ metrics, loading = false }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="w-6 h-6 bg-gray-200 rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-20 bg-gray-200 rounded mb-2" />
              <div className="h-3 w-32 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!metrics || metrics.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
        <AlertTriangle className="w-12 h-12 text-gray-900 mx-auto mb-3" />
        <p className="text-gray-600">No metrics available</p>
      </div>
    )
  }

  const getCardColor = (title: string) => {
    const lowerTitle = title.toLowerCase()
    if (lowerTitle.includes('user')) return 'from-blue-600 to-cyan-600'
    if (lowerTitle.includes('search')) return 'from-purple-600 to-pink-600'
    if (lowerTitle.includes('booking')) return 'from-green-600 to-emerald-600'
    if (lowerTitle.includes('session') || lowerTitle.includes('telehealth')) return 'from-orange-600 to-red-600'
    if (lowerTitle.includes('post') || lowerTitle.includes('community')) return 'from-indigo-600 to-blue-600'
    if (lowerTitle.includes('crisis')) return 'from-red-600 to-rose-600'
    return 'from-gray-600 to-gray-800'
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {metrics.map((metric, index) => {
        const gradientColor = getCardColor(metric.title)
        
        return (
          <Card 
            key={index}
            className="relative overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
          >
            {/* Gradient background overlay */}
            <div className={`absolute inset-0 bg-gradient-to-br ${gradientColor} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                {metric.title}
              </CardTitle>
              <div className={`p-2 rounded-lg bg-gradient-to-br ${gradientColor} shadow-md group-hover:shadow-lg transition-shadow`}>
                <div className="text-white">
                  {metric.icon}
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {/* Main value */}
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {typeof metric.value === 'number' 
                  ? metric.value.toLocaleString() 
                  : metric.value
                }
              </div>

              {/* Change indicator */}
              {metric.change !== undefined && metric.trend !== 'neutral' && (
                <div className="flex items-center gap-2">
                  {metric.trend === 'up' && (
                    <div className="flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      <span className="text-xs font-semibold">
                        +{metric.change.toFixed(1)}%
                      </span>
                    </div>
                  )}
                  {metric.trend === 'down' && (
                    <div className="flex items-center text-red-600 bg-red-50 px-2 py-1 rounded-full">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      <span className="text-xs font-semibold">
                        {metric.change.toFixed(1)}%
                      </span>
                    </div>
                  )}
                  {metric.changeLabel && (
                    <span className="text-xs text-gray-900">{metric.changeLabel}</span>
                  )}
                </div>
              )}

              {/* Neutral trend */}
              {metric.trend === 'neutral' && (
                <div className="flex items-center text-xs text-gray-900">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mr-2" />
                  <span>No significant change</span>
                </div>
              )}

              {/* No change data */}
              {metric.change === undefined && metric.trend !== 'neutral' && (
                <div className="text-xs text-gray-900">Current period</div>
              )}
            </CardContent>

            {/* Color accent bar at bottom */}
            <div className={`h-1 w-full bg-gradient-to-r ${gradientColor}`} />
          </Card>
        )
      })}
    </div>
  )
}

// Helper function to create metric data
export const createMetricCard = (
  title: string,
  value: number | string,
  iconType: keyof typeof METRIC_ICONS,
  options?: {
    change?: number
    changeLabel?: string
    trend?: 'up' | 'down' | 'neutral'
  }
): MetricCard => {
  const IconComponent = METRIC_ICONS[iconType]
  
  return {
    title,
    value,
    icon: <IconComponent className="w-6 h-6" />,
    ...options,
  }
}

// Example usage for creating metrics array
export const calculateMetrics = (
  currentData: Record<string, number>,
  previousData: Record<string, number>
): MetricCard[] => {
  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  const calculateTrend = (current: number, previous: number): 'up' | 'down' | 'neutral' => {
    if (current > previous) return 'up'
    if (current < previous) return 'down'
    return 'neutral'
  }

  return [
    {
      title: 'Active Users',
      value: currentData.activeUsers || 0,
      change: calculateChange(currentData.activeUsers, previousData.activeUsers),
      changeLabel: 'vs previous period',
      icon: <Users className="w-6 h-6" />,
      trend: calculateTrend(currentData.activeUsers, previousData.activeUsers),
    },
    {
      title: 'Searches',
      value: currentData.searches || 0,
      change: calculateChange(currentData.searches, previousData.searches),
      changeLabel: 'vs previous period',
      icon: <Search className="w-6 h-6" />,
      trend: calculateTrend(currentData.searches, previousData.searches),
    },
    {
      title: 'Bookings',
      value: currentData.bookings || 0,
      change: calculateChange(currentData.bookings, previousData.bookings),
      changeLabel: 'vs previous period',
      icon: <Calendar className="w-6 h-6" />,
      trend: calculateTrend(currentData.bookings, previousData.bookings),
    },
    {
      title: 'Telehealth Sessions',
      value: currentData.sessions || 0,
      change: calculateChange(currentData.sessions, previousData.sessions),
      changeLabel: 'vs previous period',
      icon: <Video className="w-6 h-6" />,
      trend: calculateTrend(currentData.sessions, previousData.sessions),
    },
    {
      title: 'Community Posts',
      value: currentData.communityPosts || 0,
      change: calculateChange(currentData.communityPosts, previousData.communityPosts),
      changeLabel: 'vs previous period',
      icon: <MessageSquare className="w-6 h-6" />,
      trend: calculateTrend(currentData.communityPosts, previousData.communityPosts),
    },
    {
      title: 'Crisis Events',
      value: currentData.crisisEvents || 0,
      icon: <AlertTriangle className="w-6 h-6" />,
      trend: 'neutral',
    },
  ]
}
