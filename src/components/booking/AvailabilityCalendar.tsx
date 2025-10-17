'use client'

import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface TimeSlot {
  start: Date
  end: Date
  available: boolean
  providerId: string
  sessionType?: string
}

interface AvailabilityCalendarProps {
  providerId: string
  onSlotSelect: (slot: TimeSlot) => void
  selectedDate?: Date
  sessionType?: string
  duration?: number
  minDate?: Date
  maxDate?: Date
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  providerId,
  onSlotSelect,
  selectedDate,
  sessionType,
  duration = 60,
  minDate = new Date(),
  maxDate,
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<Date | null>(selectedDate || null)
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [daysWithAvailability, setDaysWithAvailability] = useState<Set<string>>(new Set())

  // Fetch availability when day is selected
  useEffect(() => {
    if (selectedDay) {
      fetchAvailability(selectedDay)
    }
  }, [selectedDay, providerId, duration, sessionType])

  // Fetch days with availability for the month
  useEffect(() => {
    fetchMonthAvailability()
  }, [currentMonth, providerId, sessionType])

  const fetchAvailability = async (date: Date) => {
    setLoading(true)
    try {
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)

      const params = new URLSearchParams({
        providerId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        duration: duration.toString(),
      })

      if (sessionType) {
        params.append('sessionType', sessionType)
      }

      const response = await fetch(`/api/bookings/availability?${params}`)
      const data = await response.json()

      if (data.success) {
        setAvailableSlots(
          data.slots.map((slot: any) => ({
            ...slot,
            start: new Date(slot.start),
            end: new Date(slot.end),
          }))
        )
      }
    } catch (error) {
      console.error('Error fetching availability:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMonthAvailability = async () => {
    try {
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59)

      const params = new URLSearchParams({
        providerId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        summary: 'true',
      })

      if (sessionType) {
        params.append('sessionType', sessionType)
      }

      const response = await fetch(`/api/bookings/availability?${params}`)
      const data = await response.json()

      if (data.success && data.availableDays) {
        setDaysWithAvailability(new Set(data.availableDays))
      }
    } catch (error) {
      console.error('Error fetching month availability:', error)
    }
  }

  const handleDayClick = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    setSelectedDay(newDate)
    setAvailableSlots([]) // Clear slots while loading
  }

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
    setSelectedDay(null)
    setAvailableSlots([])
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
    setSelectedDay(null)
    setAvailableSlots([])
  }

  const getDaysInMonth = () => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = () => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay()
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    )
  }

  const isPast = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date < today || (minDate && date < minDate)
  }

  const isFuture = (day: number) => {
    if (!maxDate) return false
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return date > maxDate
  }

  const hasAvailability = (day: number) => {
    const dateStr = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
      .toISOString()
      .split('T')[0]
    return daysWithAvailability.has(dateStr)
  }

  const canGoPrevious = () => {
    const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    const minMonth = minDate ? new Date(minDate.getFullYear(), minDate.getMonth()) : new Date()
    return prevMonth >= minMonth
  }

  const canGoNext = () => {
    if (!maxDate) return true
    const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth())
    return nextMonth <= maxMonth
  }

  const daysInMonth = getDaysInMonth()
  const firstDay = getFirstDayOfMonth()
  const monthYear = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Select Date & Time
        </h3>
      </div>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={previousMonth}
          disabled={!canGoPrevious()}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h4 className="text-lg font-semibold text-gray-900">{monthYear}</h4>
        <button
          onClick={nextMonth}
          disabled={!canGoNext()}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next month"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Day Labels */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Empty cells for days before month starts */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Days of the month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const isSelected =
            selectedDay?.getDate() === day &&
            selectedDay?.getMonth() === currentMonth.getMonth() &&
            selectedDay?.getFullYear() === currentMonth.getFullYear()
          const isPastDay = isPast(day)
          const isFutureDay = isFuture(day)
          const isTodayDay = isToday(day)
          const hasSlots = hasAvailability(day)
          const isDisabled = isPastDay || isFutureDay

          return (
            <button
              key={day}
              onClick={() => !isDisabled && handleDayClick(day)}
              disabled={isDisabled}
              className={`
                relative p-3 text-center rounded-lg transition-all font-medium
                ${isSelected ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400 ring-offset-2' : ''}
                ${isTodayDay && !isSelected ? 'bg-blue-50 text-blue-600 border-2 border-blue-300' : ''}
                ${isPastDay || isFutureDay ? 'text-gray-300 cursor-not-allowed bg-gray-50' : ''}
                ${!isDisabled && !isSelected && !isTodayDay ? 'hover:bg-gray-100 text-gray-900' : ''}
                ${hasSlots && !isSelected && !isDisabled ? 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-green-500 after:rounded-full' : ''}
              `}
            >
              {day}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-gray-600 pt-2 border-t border-gray-200">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span>Has availability</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-blue-600 rounded-full" />
          <span>Selected</span>
        </div>
      </div>

      {/* Available Time Slots */}
      {selectedDay && (
        <div className="border-t border-gray-200 pt-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span>Available times for</span>
            <span className="text-blue-600">
              {selectedDay.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </h4>

          {loading ? (
            <div className="flex items-center justify-center py-8 text-gray-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span>Loading available slots...</span>
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 font-medium">No available slots for this day</p>
              <p className="text-sm text-gray-500 mt-1">Please select another date</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => onSlotSelect(slot)}
                  className="px-4 py-3 border-2 border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-all text-sm font-medium text-gray-900 hover:text-blue-700 hover:shadow-md"
                >
                  {slot.start.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
