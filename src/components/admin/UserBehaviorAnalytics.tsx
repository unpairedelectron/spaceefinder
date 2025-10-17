'use client'

import React from 'react'
import { TrendingUp, Users, Search, Target, Filter, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export interface BehaviorMetrics {
  searchToBookingConversion: number
  avgSearchesPerUser: number
  mostSearchedSpecialties: Array<{
    specialty: string
    count: number
  }>
  peakUsageHours: Array<{
    hour: number
    count: number
  }>
  popularFilters: Record<string, number>
}

interface UserBehaviorAnalyticsProps {
  data: BehaviorMetrics
  loading?: boolean
}

export const UserBehaviorAnalytics: React.FC<UserBehaviorAnalyticsProps> = ({
  data,
  loading = false,
}) => {
  const getConversionColor = (rate: number) => {
    if (rate >= 15) return { bg: 'bg-green-50', text: 'text-green-700', bar: 'bg-green-500', border: 'border-green-200' }
    if (rate >= 10) return { bg: 'bg-yellow-50', text: 'text-yellow-700', bar: 'bg-yellow-500', border: 'border-yellow-200' }
    return { bg: 'bg-red-50', text: 'text-red-700', bar: 'bg-red-500', border: 'border-red-200' }
  }

  const formatHour = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
    return `${displayHour}${period}`
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-8 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const conversionColors = getConversionColor(data.searchToBookingConversion)
  const maxPeakCount = Math.max(...data.peakUsageHours.map(h => h.count))

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle>User Behavior Analytics</CardTitle>
            <CardDescription className="text-white/80">
              Conversion rates and usage patterns
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Conversion Rate */}
          <div className={`${conversionColors.bg} ${conversionColors.border} border-2 rounded-xl p-4`}>
            <div className="flex items-center gap-2 mb-2">
              <Target className={`w-5 h-5 ${conversionColors.text}`} />
              <span className="text-sm font-medium text-gray-700">Search → Booking Conversion</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
              <span className={`text-4xl font-bold ${conversionColors.text}`}>
                {data.searchToBookingConversion.toFixed(1)}%
              </span>
              {data.searchToBookingConversion >= 15 && (
                <TrendingUp className={`w-5 h-5 mb-2 ${conversionColors.text}`} />
              )}
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full ${conversionColors.bar} transition-all duration-500`}
                style={{ width: `${Math.min(data.searchToBookingConversion * 5, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-600">
              {data.searchToBookingConversion >= 15 ? 'Excellent conversion rate' : 
               data.searchToBookingConversion >= 10 ? 'Good conversion rate' : 
               'Consider improving search experience'}
            </p>
          </div>

          {/* Avg Searches Per User */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-5 h-5 text-blue-700" />
              <span className="text-sm font-medium text-gray-700">Avg Searches Per User</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl font-bold text-blue-700">
                {data.avgSearchesPerUser.toFixed(1)}
              </span>
              <span className="text-sm text-gray-600 mb-2">searches</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-blue-500 transition-all duration-500"
                style={{ width: `${Math.min((data.avgSearchesPerUser / 10) * 100, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-600">
              {data.avgSearchesPerUser > 5 ? 'Users refining their searches' : 'Quick decision making'}
            </p>
          </div>
        </div>

        {/* Most Searched Specialties */}
        {data.mostSearchedSpecialties.length > 0 && (
          <div className="pt-4 border-t">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Popular Specialties</h3>
              <span className="text-xs text-gray-500 ml-auto">Top 5</span>
            </div>

            <div className="space-y-3">
              {data.mostSearchedSpecialties.slice(0, 5).map((specialty, index) => {
                const maxCount = data.mostSearchedSpecialties[0].count
                const percentage = (specialty.count / maxCount) * 100
                const colors = [
                  'from-purple-600 to-pink-600',
                  'from-blue-600 to-cyan-600',
                  'from-green-600 to-emerald-600',
                  'from-orange-600 to-red-600',
                  'from-indigo-600 to-purple-600',
                ]

                return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 bg-gradient-to-r ${colors[index]} rounded-lg flex items-center justify-center text-white text-xs font-bold`}>
                          {index + 1}
                        </div>
                        <span className="font-medium text-gray-900">{specialty.specialty}</span>
                      </div>
                      <span className="font-bold text-gray-900">{specialty.count.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${colors[index]} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Peak Usage Hours */}
        {data.peakUsageHours.length > 0 && (
          <div className="pt-6 border-t">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Peak Usage Hours</h3>
              <span className="text-xs text-gray-500 ml-auto">24-hour view</span>
            </div>

            <div className="grid grid-cols-12 gap-1 mb-2">
              {data.peakUsageHours.map((hour, index) => {
                const heightPercentage = (hour.count / maxPeakCount) * 100
                const isHigh = heightPercentage >= 75
                const isMedium = heightPercentage >= 40 && heightPercentage < 75

                return (
                  <div key={index} className="flex flex-col items-center gap-1">
                    <div className="w-full h-20 flex items-end justify-center">
                      <div
                        className={`w-full rounded-t transition-all duration-300 hover:opacity-75 ${
                          isHigh ? 'bg-red-500' : isMedium ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ height: `${heightPercentage}%` }}
                        title={`${formatHour(hour.hour)}: ${hour.count} users`}
                      />
                    </div>
                    <span className="text-[10px] text-gray-600 font-medium">
                      {hour.hour}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-4 text-xs mt-4">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded" />
                <span className="text-gray-600">High</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-500 rounded" />
                <span className="text-gray-600">Medium</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded" />
                <span className="text-gray-600">Low</span>
              </div>
            </div>
          </div>
        )}

        {/* Popular Filters */}
        {Object.keys(data.popularFilters).length > 0 && (
          <div className="pt-6 border-t">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Popular Search Filters</h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.entries(data.popularFilters)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([filter, count], index) => {
                  const colors = [
                    'bg-purple-100 text-purple-700 border-purple-300',
                    'bg-blue-100 text-blue-700 border-blue-300',
                    'bg-green-100 text-green-700 border-green-300',
                    'bg-orange-100 text-orange-700 border-orange-300',
                    'bg-pink-100 text-pink-700 border-pink-300',
                  ]
                  const colorClass = colors[index % colors.length]

                  return (
                    <div
                      key={filter}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 ${colorClass} transition-all duration-200 hover:shadow-md hover:scale-105`}
                    >
                      <span className="font-medium text-sm">{filter}</span>
                      <span className="font-bold text-xs">{count.toLocaleString()}</span>
                    </div>
                  )
                })}
            </div>
          </div>
        )}

        {/* Insights */}
        <div className="pt-6 border-t">
          <h3 className="font-semibold text-gray-900 mb-3">Key Insights</h3>
          <div className="space-y-2">
            <div className="flex items-start gap-2 text-sm">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
              <span className="text-gray-700">
                Users perform an average of <strong>{data.avgSearchesPerUser.toFixed(1)} searches</strong> before making a decision
              </span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0" />
              <span className="text-gray-700">
                <strong>{data.searchToBookingConversion.toFixed(1)}%</strong> of searches result in a booking
              </span>
            </div>
            {data.mostSearchedSpecialties.length > 0 && (
              <div className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0" />
                <span className="text-gray-700">
                  <strong>{data.mostSearchedSpecialties[0].specialty}</strong> is the most searched specialty
                </span>
              </div>
            )}
            {data.peakUsageHours.length > 0 && (
              <div className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2 flex-shrink-0" />
                <span className="text-gray-700">
                  Peak usage occurs at <strong>{formatHour(
                    data.peakUsageHours.reduce((max, h) => h.count > max.count ? h : max).hour
                  )}</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
