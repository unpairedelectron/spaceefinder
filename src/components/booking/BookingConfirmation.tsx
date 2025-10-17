'use client'

import React from 'react'
import { CheckCircle, Calendar, Clock, Video, Phone, MapPin, User, FileText, Download, Share2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export interface Appointment {
  id: string
  provider_id: string
  provider_name: string
  provider_title?: string
  provider_image_url?: string
  appointment_date: Date | string
  duration: number
  session_type: 'in_person' | 'video_call' | 'phone_call'
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  location?: string
  meeting_link?: string
  confirmation_code?: string
}

interface BookingConfirmationProps {
  appointment: Appointment
  onAddToCalendar?: () => void
  onDownloadReceipt?: () => void
  onShare?: () => void
  onSendEmail?: () => void
  onViewAppointments?: () => void
  onGoHome?: () => void
}

export const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  appointment,
  onAddToCalendar,
  onDownloadReceipt,
  onShare,
  onSendEmail,
  onViewAppointments,
  onGoHome,
}) => {
  const appointmentDate = typeof appointment.appointment_date === 'string' 
    ? new Date(appointment.appointment_date) 
    : appointment.appointment_date

  const endTime = new Date(appointmentDate.getTime() + appointment.duration * 60000)

  const getSessionTypeInfo = () => {
    switch (appointment.session_type) {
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
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Success Animation */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-500 delay-150">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
        <p className="text-lg text-gray-600 mb-4">
          Your appointment with {appointment.provider_name} has been successfully scheduled
        </p>
        {appointment.confirmation_code && (
          <div className="inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
            <span className="text-sm text-gray-600">Confirmation Code:</span>
            <span className="font-mono font-bold text-gray-900">{appointment.confirmation_code}</span>
          </div>
        )}
      </div>

      {/* Appointment Details */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Provider Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center overflow-hidden">
              {appointment.provider_image_url ? (
                <img
                  src={appointment.provider_image_url}
                  alt={appointment.provider_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold">{appointment.provider_name}</h2>
              {appointment.provider_title && (
                <p className="text-blue-100">{appointment.provider_title}</p>
              )}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 space-y-4">
          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium mb-1">Date</p>
                <p className="font-bold text-gray-900">
                  {appointmentDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium mb-1">Time</p>
                <p className="font-bold text-gray-900">
                  {appointmentDate.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}{' '}
                  -{' '}
                  {endTime.toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </p>
                <p className="text-xs text-gray-600 mt-1">{appointment.duration} minutes</p>
              </div>
            </div>
          </div>

          {/* Session Type */}
          <div className={`flex items-start gap-3 p-4 ${sessionInfo.bgColor} rounded-lg border border-gray-200`}>
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
              <SessionIcon className={`w-5 h-5 ${sessionInfo.color}`} />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-600 font-medium mb-1">Session Type</p>
              <p className={`font-bold ${sessionInfo.color} mb-2`}>{sessionInfo.label}</p>
              {appointment.session_type === 'video_call' && appointment.meeting_link && (
                <a
                  href={appointment.meeting_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Join Video Call (link will be sent closer to appointment)
                </a>
              )}
              {appointment.session_type === 'in_person' && appointment.location && (
                <p className="text-sm text-gray-700">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  {appointment.location}
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          {appointment.notes && (
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <FileText className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-600 font-medium mb-1">Notes</p>
                <p className="text-sm text-gray-700">{appointment.notes}</p>
              </div>
            </div>
          )}

          {/* Status Badge */}
          <div className="flex justify-center pt-2">
            <Badge className="bg-green-100 text-green-700 border-green-300 px-4 py-2">
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirmed
            </Badge>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={onAddToCalendar}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Calendar className="w-6 h-6 text-blue-600" />
            <span className="text-xs font-medium text-gray-700">Add to Calendar</span>
          </button>
          <button
            onClick={onDownloadReceipt}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Download className="w-6 h-6 text-purple-600" />
            <span className="text-xs font-medium text-gray-700">Download Receipt</span>
          </button>
          <button
            onClick={onShare}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Share2 className="w-6 h-6 text-green-600" />
            <span className="text-xs font-medium text-gray-700">Share Details</span>
          </button>
          <button
            onClick={onSendEmail}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Mail className="w-6 h-6 text-orange-600" />
            <span className="text-xs font-medium text-gray-700">Email Confirmation</span>
          </button>
        </div>
      </div>

      {/* Important Reminders */}
      <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Important Reminders
        </h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
            <span>You'll receive a reminder 24 hours before your appointment</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
            <span>Please arrive/log in 5 minutes early</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
            <span>Cancel at least 24 hours in advance to avoid fees</span>
          </li>
          {appointment.session_type === 'video_call' && (
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
              <span>Test your camera and microphone before the session</span>
            </li>
          )}
        </ul>
      </div>

      {/* Navigation Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button onClick={onViewAppointments} variant="outline" className="flex-1">
          <Calendar className="w-4 h-4 mr-2" />
          View All Appointments
        </Button>
        <Button onClick={onGoHome} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          Go to Dashboard
        </Button>
      </div>
    </div>
  )
}
