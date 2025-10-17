'use client'

import React, { useState } from 'react'
import { X, AlertCircle, Calendar, Clock, User, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface Appointment {
  id: string
  provider_name: string
  provider_image_url?: string
  appointment_date: Date | string
  duration: number
  session_type: 'in_person' | 'video_call' | 'phone_call'
}

interface CancellationModalProps {
  appointment: Appointment
  isOpen: boolean
  onClose: () => void
  onConfirm: (appointmentId: string, reason: string, customReason?: string) => Promise<void>
  loading?: boolean
}

const CANCELLATION_REASONS = [
  { value: 'rescheduling', label: 'Need to reschedule for a different time' },
  { value: 'no_longer_needed', label: 'No longer need the appointment' },
  { value: 'provider_issue', label: 'Issue with the provider' },
  { value: 'emergency', label: 'Emergency or unexpected conflict' },
  { value: 'other', label: 'Other reason' },
]

export const CancellationModal: React.FC<CancellationModalProps> = ({
  appointment,
  isOpen,
  onClose,
  onConfirm,
  loading = false,
}) => {
  const [selectedReason, setSelectedReason] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const appointmentDate = typeof appointment.appointment_date === 'string'
    ? new Date(appointment.appointment_date)
    : appointment.appointment_date

  const now = new Date()
  const hoursUntil = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60)
  const willIncurFee = hoursUntil < 24

  const handleSubmit = async () => {
    setError('')

    if (!selectedReason) {
      setError('Please select a reason for cancellation')
      return
    }

    if (selectedReason === 'other' && !customReason.trim()) {
      setError('Please provide a reason for cancellation')
      return
    }

    if (!acceptedPolicy) {
      setError('Please accept the cancellation policy to continue')
      return
    }

    try {
      await onConfirm(
        appointment.id,
        selectedReason,
        selectedReason === 'other' ? customReason : undefined
      )
      setSuccess(true)
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel appointment')
    }
  }

  if (!isOpen) return null

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in slide-in-from-bottom-4 duration-300">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Appointment Cancelled</h3>
            <p className="text-gray-600">Your appointment has been successfully cancelled.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Cancel Appointment?</h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Appointment Summary */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {appointment.provider_image_url ? (
                  <img
                    src={appointment.provider_image_url}
                    alt={appointment.provider_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6 text-gray-600" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{appointment.provider_name}</h3>
                <p className="text-sm text-gray-600 capitalize">{appointment.session_type.replace('_', ' ')}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Calendar className="w-4 h-4 text-gray-900" />
                <span>
                  {appointmentDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Clock className="w-4 h-4 text-gray-900" />
                <span>
                  {appointmentDate.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}{' '}
                  ({appointment.duration} min)
                </span>
              </div>
            </div>
          </div>

          {/* Cancellation Fee Warning */}
          {willIncurFee && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-900 mb-1">Late Cancellation Fee</h4>
                  <p className="text-sm text-red-800">
                    Cancelling less than 24 hours before your appointment may result in a cancellation fee.
                    The fee will be charged according to the provider's cancellation policy.
                  </p>
                  <p className="text-sm text-red-800 mt-2 font-medium">
                    Time until appointment: {Math.floor(hoursUntil)} hours {Math.floor((hoursUntil % 1) * 60)} minutes
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cancellation Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Reason for cancellation <span className="text-red-600">*</span>
            </label>
            <div className="space-y-2">
              {CANCELLATION_REASONS.map((reason) => (
                <label
                  key={reason.value}
                  className={`flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedReason === reason.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancellation-reason"
                    value={reason.value}
                    checked={selectedReason === reason.value}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    disabled={loading}
                    className="mt-1 w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">{reason.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Custom Reason Textarea */}
          {selectedReason === 'other' && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Please specify your reason <span className="text-red-600">*</span>
              </label>
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                disabled={loading}
                placeholder="Please provide more details about why you're cancelling..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-gray-900 mt-1">{customReason.length}/500 characters</p>
            </div>
          )}

          {/* Policy Acceptance */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
                disabled={loading}
                className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <div className="text-sm">
                <span className="text-gray-900 font-medium">I understand the cancellation policy</span>
                <p className="text-gray-700 mt-1">
                  I acknowledge that {willIncurFee ? 'a cancellation fee may apply' : 'I am cancelling within the allowed timeframe'} and that this action cannot be undone. I may need to rebook if I want to schedule another appointment.
                </p>
              </div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900 text-sm">Error</p>
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <Button
              onClick={onClose}
              disabled={loading}
              variant="outline"
              className="flex-1"
            >
              Keep Appointment
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || !selectedReason || !acceptedPolicy}
              className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cancelling...
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Confirm Cancellation
                </>
              )}
            </Button>
          </div>

          {/* Additional Info */}
          <div className="text-xs text-gray-900 text-center pt-2">
            If you need to reschedule instead of cancel, please keep this appointment and use the reschedule option.
          </div>
        </div>
      </div>
    </div>
  )
}
