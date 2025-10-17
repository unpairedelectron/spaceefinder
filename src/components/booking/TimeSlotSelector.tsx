'use client'

import React, { useState, useEffect } from 'react'
import { Clock, Calendar, Video, Phone, MapPin, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { TimeSlot } from './AvailabilityCalendar'

interface TimeSlotSelectorProps {
  providerId: string
  selectedDate: Date
  duration: number
  sessionType?: 'in_person' | 'video_call' | 'phone_call'
  onSlotSelect: (slot: TimeSlot) => void
  selectedSlot?: TimeSlot | null
  showSessionTypeSelector?: boolean
  onSessionTypeChange?: (type: 'in_person' | 'video_call' | 'phone_call') => void
}

export const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
  providerId,
  selectedDate,
  duration,
  sessionType = 'video_call',
  onSlotSelect,
  selectedSlot,
  showSessionTypeSelector = true,
  onSessionTypeChange,
}) => {
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [currentSessionType, setCurrentSessionType] = useState(sessionType)
  const [groupedSlots, setGroupedSlots] = useState<{
    morning: TimeSlot[]
    afternoon: TimeSlot[]
    evening: TimeSlot[]
  }>({ morning: [], afternoon: [], evening: [] })

  useEffect(() => {
    fetchTimeSlots()
  }, [selectedDate, providerId, duration, currentSessionType])

  useEffect(() => {
    // Group slots by time of day
    const morning: TimeSlot[] = []
    const afternoon: TimeSlot[] = []
    const evening: TimeSlot[] = []

    slots.forEach((slot) => {
      const hour = slot.start.getHours()
      if (hour < 12) {
        morning.push(slot)
      } else if (hour < 17) {
        afternoon.push(slot)
      } else {
        evening.push(slot)
      }
    })

    setGroupedSlots({ morning, afternoon, evening })
  }, [slots])

  const fetchTimeSlots = async () => {
    setLoading(true)
    try {
      const startDate = new Date(selectedDate)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(selectedDate)
      endDate.setHours(23, 59, 59, 999)

      const params = new URLSearchParams({
        providerId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        duration: duration.toString(),
        sessionType: currentSessionType,
      })

      const response = await fetch(`/api/bookings/availability?${params}`)
      const data = await response.json()

      if (data.success) {
        setSlots(
          data.slots.map((slot: any) => ({
            ...slot,
            start: new Date(slot.start),
            end: new Date(slot.end),
          }))
        )
      }
    } catch (error) {
      console.error('Error fetching time slots:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSessionTypeChange = (type: 'in_person' | 'video_call' | 'phone_call') => {
    setCurrentSessionType(type)
    onSessionTypeChange?.(type)
  }

  const isSlotSelected = (slot: TimeSlot) => {
    if (!selectedSlot) return false
    return (
      slot.start.getTime() === selectedSlot.start.getTime() &&
      slot.end.getTime() === selectedSlot.end.getTime()
    )
  }

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case 'video_call':
        return <Video className="w-4 h-4" />
      case 'phone_call':
        return <Phone className="w-4 h-4" />
      case 'in_person':
        return <MapPin className="w-4 h-4" />
      default:
        return null
    }
  }

  const renderTimeSlot = (slot: TimeSlot) => {
    const isSelected = isSlotSelected(slot)
    return (
      <button
        key={slot.start.toISOString()}
        onClick={() => onSlotSelect(slot)}
        disabled={!slot.available}
        className={`
          relative px-4 py-3 rounded-lg border-2 transition-all font-medium text-sm
          ${
            isSelected
              ? 'bg-blue-600 border-blue-600 text-white shadow-lg ring-2 ring-blue-400 ring-offset-2'
              : slot.available
              ? 'border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-500 text-gray-900 hover:text-blue-700 hover:shadow-md'
              : 'border-gray-200 bg-gray-50 text-gray-900 cursor-not-allowed'
          }
        `}
      >
        <div className="flex items-center justify-between gap-2">
          <span>
            {slot.start.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </span>
          {isSelected && <CheckCircle className="w-4 h-4" />}
        </div>
      </button>
    )
  }

  const renderTimeGroup = (title: string, timeSlots: TimeSlot[], icon: React.ReactNode) => {
    if (timeSlots.length === 0) return null

    return (
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          {icon}
          <span>{title}</span>
          <Badge className="bg-gray-100 text-gray-700 border-gray-300">
            {timeSlots.length} slot{timeSlots.length !== 1 ? 's' : ''}
          </Badge>
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {timeSlots.map((slot) => renderTimeSlot(slot))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Session Type Selector */}
      {showSessionTypeSelector && (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Session Type</h3>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleSessionTypeChange('video_call')}
              className={`
                p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                ${
                  currentSessionType === 'video_call'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-md'
                    : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700'
                }
              `}
            >
              <Video className="w-6 h-6" />
              <span className="text-sm font-medium">Video Call</span>
            </button>
            <button
              onClick={() => handleSessionTypeChange('phone_call')}
              className={`
                p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                ${
                  currentSessionType === 'phone_call'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-md'
                    : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700'
                }
              `}
            >
              <Phone className="w-6 h-6" />
              <span className="text-sm font-medium">Phone Call</span>
            </button>
            <button
              onClick={() => handleSessionTypeChange('in_person')}
              className={`
                p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                ${
                  currentSessionType === 'in_person'
                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-md'
                    : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700'
                }
              `}
            >
              <MapPin className="w-6 h-6" />
              <span className="text-sm font-medium">In Person</span>
            </button>
          </div>
        </div>
      )}

      {/* Selected Date Display */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm text-blue-600 font-medium">Selected Date</p>
            <p className="text-lg font-bold text-blue-900">
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <div className="ml-auto">
            <Badge className="bg-blue-600 text-white border-0">
              <Clock className="w-3 h-3 mr-1" />
              {duration} min
            </Badge>
          </div>
        </div>
      </div>

      {/* Time Slots */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Select Time</h3>
          {!loading && slots.length > 0 && (
            <p className="text-sm text-gray-600">
              {slots.filter((s) => s.available).length} slot{slots.filter((s) => s.available).length !== 1 ? 's' : ''} available
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-900">
            <Loader2 className="w-8 h-8 animate-spin mr-3" />
            <span className="text-lg">Loading available times...</span>
          </div>
        ) : slots.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Clock className="w-16 h-16 text-gray-900 mx-auto mb-3" />
            <p className="text-gray-600 font-medium text-lg mb-1">No available time slots</p>
            <p className="text-sm text-gray-900">Please select a different date or session type</p>
          </div>
        ) : (
          <div className="space-y-6">
            {renderTimeGroup('Morning', groupedSlots.morning, <Clock className="w-5 h-5 text-orange-500" />)}
            {renderTimeGroup('Afternoon', groupedSlots.afternoon, <Clock className="w-5 h-5 text-yellow-500" />)}
            {renderTimeGroup('Evening', groupedSlots.evening, <Clock className="w-5 h-5 text-purple-500" />)}
          </div>
        )}
      </div>

      {/* Selected Slot Summary */}
      {selectedSlot && (
        <div className="bg-green-50 rounded-lg p-4 border border-green-200 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-green-600 font-medium mb-1">Time Slot Selected</p>
              <p className="font-semibold text-green-900">
                {selectedSlot.start.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}{' '}
                -{' '}
                {selectedSlot.end.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-green-600 text-white border-0">
                  {getSessionTypeIcon(currentSessionType)}
                  <span className="ml-1">
                    {currentSessionType === 'video_call' && 'Video Call'}
                    {currentSessionType === 'phone_call' && 'Phone Call'}
                    {currentSessionType === 'in_person' && 'In Person'}
                  </span>
                </Badge>
                <Badge className="bg-green-600 text-white border-0">
                  {duration} minutes
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
