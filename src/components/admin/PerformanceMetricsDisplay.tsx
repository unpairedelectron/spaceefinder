'use client'

import React from 'react'
import { Activity, Clock, Database, AlertTriangle, TrendingUp, TrendingDown, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export interface PerformanceMetrics {
  avgPageLoadTime: number
  avgApiResponseTime: number
  avgDbQueryTime: number
  errorRate: number
  slowestEndpoints?: Array<{
    endpoint: string
    avgDuration: number
    count: number
  }>
}

interface PerformanceMetricsDisplayProps {
  data: PerformanceMetrics
  loading?: boolean
}

export const PerformanceMetricsDisplay: React.FC<PerformanceMetricsDisplayProps> = ({
  data,
  loading = false,
}) => {
  const getPerformanceLevel = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'excellent'
    if (value <= thresholds.warning) return 'good'
    return 'poor'
  }

  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'excellent':
        return { bg: 'bg-green-50', text: 'text-green-700', bar: 'bg-green-500', border: 'border-green-200' }
      case 'good':
        return { bg: 'bg-yellow-50', text: 'text-yellow-700', bar: 'bg-yellow-500', border: 'border-yellow-200' }
      case 'poor':
        return { bg: 'bg-red-50', text: 'text-red-700', bar: 'bg-red-500', border: 'border-red-200' }
      default:
        return { bg: 'bg-gray-50', text: 'text-gray-700', bar: 'bg-gray-500', border: 'border-gray-200' }
    }
  }

  const metrics = [
    {
      label: 'Avg Page Load Time',
      value: data.avgPageLoadTime,
      unit: 'ms',
      icon: Zap,
      thresholds: { good: 1000, warning: 3000 },
      description: 'Time for pages to fully load',
    },
    {
      label: 'Avg API Response Time',
      value: data.avgApiResponseTime,
      unit: 'ms',
      icon: Activity,
      thresholds: { good: 200, warning: 500 },
      description: 'Average API endpoint response',
    },
    {
      label: 'Avg DB Query Time',
      value: data.avgDbQueryTime,
      unit: 'ms',
      icon: Database,
      thresholds: { good: 50, warning: 200 },
      description: 'Database query execution time',
    },
    {
      label: 'Error Rate',
      value: data.errorRate,
      unit: '%',
      icon: AlertTriangle,
      thresholds: { good: 1, warning: 5 },
      description: 'Percentage of failed requests',
    },
  ]

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 animate-spin text-gray-900" />
            <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription className="text-white/80">
              Average response times and error rates
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Main Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {metrics.map((metric, index) => {
            const level = getPerformanceLevel(metric.value, metric.thresholds)
            const colors = getPerformanceColor(level)
            const IconComponent = metric.icon
            const percentage = Math.min((metric.value / (metric.thresholds.warning * 2)) * 100, 100)

            return (
              <div
                key={index}
                className={`${colors.bg} ${colors.border} border-2 rounded-xl p-4 transition-all duration-300 hover:shadow-lg`}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 ${colors.bg} border ${colors.border} rounded-lg`}>
                      <IconComponent className={`w-4 h-4 ${colors.text}`} />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full ${colors.bg} ${colors.text} font-semibold border ${colors.border}`}>
                    {level.toUpperCase()}
                  </div>
                </div>

                {/* Value */}
                <div className="mb-2">
                  <span className={`text-3xl font-bold ${colors.text}`}>
                    {metric.value.toFixed(metric.unit === '%' ? 2 : 0)}
                  </span>
                  <span className={`text-sm ${colors.text} ml-1`}>{metric.unit}</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full ${colors.bar} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                {/* Description */}
                <p className="text-xs text-gray-600">{metric.description}</p>

                {/* Thresholds */}
                <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between text-xs text-gray-900">
                  <span>Good: ≤{metric.thresholds.good}{metric.unit}</span>
                  <span>Warning: ≤{metric.thresholds.warning}{metric.unit}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Slowest Endpoints */}
        {data.slowestEndpoints && data.slowestEndpoints.length > 0 && (
          <div className="pt-6 border-t">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Slowest Endpoints</h3>
              <span className="text-xs text-gray-900 ml-auto">Top 5</span>
            </div>

            <div className="space-y-3">
              {data.slowestEndpoints.slice(0, 5).map((endpoint, index) => {
                const maxDuration = Math.max(...data.slowestEndpoints!.map(e => e.avgDuration))
                const widthPercentage = (endpoint.avgDuration / maxDuration) * 100
                const color = endpoint.avgDuration > 500 ? 'red' : endpoint.avgDuration > 200 ? 'yellow' : 'green'

                return (
                  <div key={index} className="space-y-1">
                    {/* Endpoint info */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="font-mono text-xs text-gray-600">#{index + 1}</span>
                        <span className="truncate font-medium text-gray-900" title={endpoint.endpoint}>
                          {endpoint.endpoint}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        <span className="text-xs text-gray-900">{endpoint.count} calls</span>
                        <span className={`font-bold text-${color}-600 min-w-[60px] text-right`}>
                          {endpoint.avgDuration.toFixed(0)}ms
                        </span>
                      </div>
                    </div>

                    {/* Duration bar */}
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-${color}-500 transition-all duration-500`}
                        style={{ width: `${widthPercentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Performance Tip */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800">
                  <span className="font-semibold">Performance Tip: </span>
                  Consider caching or optimizing endpoints with response times above 500ms.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Overall Performance Score */}
        <div className="pt-6 border-t">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Overall Performance Score</h3>
            {calculatePerformanceScore(data) >= 80 && <TrendingUp className="w-5 h-5 text-green-600" />}
            {calculatePerformanceScore(data) < 60 && <TrendingDown className="w-5 h-5 text-red-600" />}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    calculatePerformanceScore(data) >= 80
                      ? 'bg-green-500'
                      : calculatePerformanceScore(data) >= 60
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${calculatePerformanceScore(data)}%` }}
                />
              </div>
            </div>
            <span className="text-2xl font-bold text-gray-900 min-w-[60px] text-right">
              {calculatePerformanceScore(data)}
            </span>
          </div>
          <p className="text-xs text-gray-900 mt-2">
            {calculatePerformanceScore(data) >= 80 && 'Excellent performance across all metrics'}
            {calculatePerformanceScore(data) >= 60 && calculatePerformanceScore(data) < 80 && 'Good performance with room for improvement'}
            {calculatePerformanceScore(data) < 60 && 'Performance needs attention - consider optimizations'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// Helper function to calculate overall performance score (0-100)
export const calculatePerformanceScore = (data: PerformanceMetrics): number => {
  const pageLoadScore = Math.max(0, 100 - (data.avgPageLoadTime / 30)) // 3000ms = 0 points
  const apiScore = Math.max(0, 100 - (data.avgApiResponseTime / 5)) // 500ms = 0 points
  const dbScore = Math.max(0, 100 - (data.avgDbQueryTime / 2)) // 200ms = 0 points
  const errorScore = Math.max(0, 100 - (data.errorRate * 10)) // 10% = 0 points

  return Math.round((pageLoadScore + apiScore + dbScore + errorScore) / 4)
}
