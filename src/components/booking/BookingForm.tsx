'use client'

import React, { useState } from 'react'
import { Calendar, Clock, Video, Phone, MapPin, User, FileText, AlertCircle, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import type { TimeSlot } from './AvailabilityCalendar'

export interface BookingFormData {
  provider_id: string
  provider_name: string
  appointment_date: Date
  duration: number
  session_type: 'in_person' | 'video_call' | 'phone_call'
  time_slot: TimeSlot
  notes?: string
  is_first_session?: boolean
  reason_for_visit?: string
  preferred_contact?: string
}

interface BookingFormProps {
  providerName: string
  providerId: string
  timeSlot: TimeSlot | null
  sessionType: 'in_person' | 'video_call' | 'phone_call'
  duration: number
  onSubmit: (data: BookingFormData) => Promise<void>
  onCancel?: () => void
  loading?: boolean
}

export const BookingForm: React.FC<BookingFormProps> = ({
  providerName,
  providerId,
  timeSlot,
  sessionType,
  duration,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [notes, setNotes] = useState('')
  const [isFirstSession, setIsFirstSession] = useState(false)
  const [reasonForVisit, setReasonForVisit] = useState('')
  const [preferredContact, setPreferredContact] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!timeSlot) {
      setError('Please select a time slot')
      return
    }

    try {
      setError(null)
      await onSubmit({
        provider_id: providerId,
        provider_name: providerName,
        appointment_date: timeSlot.start,
        duration,
        session_type: sessionType,
        time_slot: timeSlot,
        notes: notes.trim() || undefined,
        is_first_session: isFirstSession,
        reason_for_visit: reasonForVisit.trim() || undefined,
        preferred_contact: preferredContact.trim() || undefined,
      })
    } catch (err: any) {
      setError(err.message || 'Failed to create booking')
    }
  }

  const getSessionTypeInfo = () => {
    switch (sessionType) {
      case 'video_call':
        return { icon: Video, label: 'Video Call', color: 'text-blue-600', bgColor: 'bg-blue-50' }
      case 'phone_call':
        return { icon: Phone, label: 'Phone Call', color: 'text-green-600', bgColor: 'bg-green-50' }
      case 'in_person':
        return { icon: MapPin, label: 'In Person', color: 'text-purple-600', bgColor: 'bg-purple-50' }
    }
  }

  const sessionInfo = getSessionTypeInfo()
  const SessionIcon = sessionInfo.icon

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Booking</h2>
        <p className="text-gray-600">Session with {providerName}</p>
      </div>

      {/* Booking Summary */}
      {timeSlot && (
        <div className={`${sessionInfo.bgColor} rounded-xl p-4 border border-gray-200 space-y-3`}>
          <h3 className="font-semibold text-gray-900 mb-3">Booking Details</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Date */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Date</p>
                <p className="font-semibold text-gray-900">
                  {timeSlot.start.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Time</p>
                <p className="font-semibold text-gray-900">
                  {timeSlot.start.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </p>
              </div>
            </div>

            {/* Session Type */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <SessionIcon className={`w-5 h-5 ${sessionInfo.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-600">Session Type</p>
                <p className={`font-semibold ${sessionInfo.color}`}>{sessionInfo.label}</p>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Duration</p>
                <p className="font-semibold text-gray-900">{duration} minutes</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reason for Visit */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Reason for Visit <span className="text-red-500">*</span>
        </label>
        <Input
          value={reasonForVisit}
          onChange={(e) => setReasonForVisit(e.target.value)}
          placeholder="E.g., Anxiety management, relationship issues, depression..."
          required
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Additional Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any specific concerns or topics you'd like to discuss..."
          rows={4}
          maxLength={500}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
        />
        <p className="text-xs text-gray-900 mt-1">{notes.length}/500 characters</p>
      </div>

      {/* Preferred Contact */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Preferred Contact Method
        </label>
        <Input
          value={preferredContact}
          onChange={(e) => setPreferredContact(e.target.value)}
          placeholder="Email, phone, or text"
        />
      </div>

      {/* First Session Checkbox */}
      <div className="flex items-start gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
        <input
          type="checkbox"
          id="firstSession"
          checked={isFirstSession}
          onChange={(e) => setIsFirstSession(e.target.checked)}
          className="mt-0.5 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <label htmlFor="firstSession" className="text-sm text-gray-700 cursor-pointer">
          <span className="font-medium">This is my first session with this provider</span>
          <p className="text-xs text-gray-600 mt-1">
            First sessions typically include an intake assessment and goal setting
          </p>
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Booking Error</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Important Notice */}
      <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium mb-1">Cancellation Policy</p>
            <p>Please cancel at least 24 hours in advance to avoid a cancellation fee.</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
        <Button
          type="submit"
          disabled={loading || !timeSlot}
          className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 py-3"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating Booking...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirm Booking
            </>
          )}
        </Button>
        {onCancel && (
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            disabled={loading}
            className="sm:w-32"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
