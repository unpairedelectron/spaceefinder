'use client'

import React from 'react'
import { Calendar, Clock } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type TimeRange = 'day' | 'week' | 'month' | 'year' | 'all'

interface TimeRangeSelectorProps {
  value: TimeRange
  onChange: (value: TimeRange) => void
  availableRanges?: TimeRange[]
  showLabels?: boolean
}

const RANGE_CONFIG: Record<TimeRange, { label: string; shortLabel: string; description: string }> = {
  day: {
    label: 'Today',
    shortLabel: 'Day',
    description: 'Last 24 hours',
  },
  week: {
    label: 'This Week',
    shortLabel: 'Week',
    description: 'Last 7 days',
  },
  month: {
    label: 'This Month',
    shortLabel: 'Month',
    description: 'Last 30 days',
  },
  year: {
    label: 'This Year',
    shortLabel: 'Year',
    description: 'Last 12 months',
  },
  all: {
    label: 'All Time',
    shortLabel: 'All',
    description: 'Since beginning',
  },
}

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  value,
  onChange,
  availableRanges = ['day', 'week', 'month'],
  showLabels = true,
}) => {
  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-2 inline-flex items-center gap-2">
      {showLabels && (
        <div className="flex items-center gap-2 px-3 text-gray-600">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-medium">Time Range:</span>
        </div>
      )}
      
      <Tabs value={value} onValueChange={(v) => onChange(v as TimeRange)}>
        <TabsList className="bg-gray-100">
          {availableRanges.map((range) => (
            <TabsTrigger
              key={range}
              value={range}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white"
            >
              {RANGE_CONFIG[range].label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}

// Helper to get date range from TimeRange
export const getDateRangeFromTimeRange = (timeRange: TimeRange): { start: Date; end: Date } => {
  const end = new Date()
  const start = new Date()

  switch (timeRange) {
    case 'day':
      start.setHours(0, 0, 0, 0)
      break
    case 'week':
      start.setDate(start.getDate() - 7)
      break
    case 'month':
      start.setMonth(start.getMonth() - 1)
      break
    case 'year':
      start.setFullYear(start.getFullYear() - 1)
      break
    case 'all':
      start.setFullYear(2020, 0, 1) // Set to a far past date
      break
  }

  return { start, end }
}
