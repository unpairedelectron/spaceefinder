'use client'

import React, { useState } from 'react'
import { Calendar, Clock, Video, Phone, MapPin, User, FileText, MoreVertical, X, Edit, Trash2, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react'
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
}

interface BookingSummaryProps {
  appointment: Appointment
  variant?: 'compact' | 'full'
  onCancel?: (appointmentId: string) => void
  onReschedule?: (appointmentId: string) => void
  onJoinSession?: (appointmentId: string) => void
  onViewDetails?: (appointmentId: string) => void
  showActions?: boolean
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  appointment,
  variant = 'full',
  onCancel,
  onReschedule,
  onJoinSession,
  onViewDetails,
  showActions = true,
}) => {
  const [showNotes, setShowNotes] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  const appointmentDate = typeof appointment.appointment_date === 'string'
    ? new Date(appointment.appointment_date)
    : appointment.appointment_date

  const now = new Date()
  const timeUntil = appointmentDate.getTime() - now.getTime()
  const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60))
  const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60))

  const canJoin = timeUntil > 0 && timeUntil <= 10 * 60 * 1000 // Can join 10 minutes before
  const isUpcoming = timeUntil > 0

  const getStatusColor = () => {
    switch (appointment.status) {
      case 'scheduled':
      case 'confirmed':
        return 'bg-blue-100 text-blue-700 border-blue-300'
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-300'
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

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

  if (variant === 'compact') {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          {/* Provider Avatar */}
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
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

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 truncate">{appointment.provider_name}</h4>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-3 h-3" />
              <span>{appointmentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              <Clock className="w-3 h-3 ml-1" />
              <span>
                {appointmentDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
              </span>
            </div>
          </div>

          {/* Status Badge */}
          <Badge className={getStatusColor()}>
            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
          </Badge>

          {/* Action Button */}
          {showActions && canJoin && appointment.session_type !== 'in_person' && (
            <Button size="sm" onClick={() => onJoinSession?.(appointment.id)} className="bg-green-600 hover:bg-green-700">
              Join
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white relative">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center overflow-hidden">
            {appointment.provider_image_url ? (
              <img
                src={appointment.provider_image_url}
                alt={appointment.provider_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-7 h-7 text-white" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg">{appointment.provider_name}</h3>
            {appointment.provider_title && <p className="text-blue-100 text-sm">{appointment.provider_title}</p>}
          </div>
          {showActions && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 py-1 min-w-[160px] z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={() => {
                      onViewDetails?.(appointment.id)
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Details
                  </button>
                  {isUpcoming && (
                    <button
                      onClick={() => {
                        onReschedule?.(appointment.id)
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Reschedule
                    </button>
                  )}
                  {isUpcoming && (
                    <button
                      onClick={() => {
                        onCancel?.(appointment.id)
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="mt-3">
          <Badge className={`${getStatusColor()} border`}>
            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Countdown (if within 24 hours) */}
        {isUpcoming && hoursUntil < 24 && hoursUntil >= 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-orange-700">
              <Clock className="w-5 h-5" />
              <span className="font-semibold">
                {hoursUntil > 0 && `${hoursUntil}h `}
                {minutesUntil}m until appointment
              </span>
            </div>
          </div>
        )}

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
            <Calendar className="w-5 h-5 text-gray-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Date</p>
              <p className="font-semibold text-gray-900">
                {appointmentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-600">
                {appointmentDate.toLocaleDateString('en-US', { weekday: 'long' })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
            <Clock className="w-5 h-5 text-gray-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Time</p>
              <p className="font-semibold text-gray-900">
                {appointmentDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
              </p>
              <p className="text-xs text-gray-600">{appointment.duration} minutes</p>
            </div>
          </div>
        </div>

        {/* Session Type */}
        <div className={`flex items-center gap-3 p-3 ${sessionInfo.bgColor} rounded-lg border border-gray-200`}>
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
            <SessionIcon className={`w-5 h-5 ${sessionInfo.color}`} />
          </div>
          <div>
            <p className="text-xs text-gray-600 font-medium">Session Type</p>
            <p className={`font-semibold ${sessionInfo.color}`}>{sessionInfo.label}</p>
          </div>
        </div>

        {/* Location/Meeting Link */}
        {appointment.session_type === 'in_person' && appointment.location && (
          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
            <MapPin className="w-5 h-5 text-gray-600 mt-0.5" />
            <div>
              <p className="text-xs text-gray-600 font-medium">Location</p>
              <p className="text-sm text-gray-900">{appointment.location}</p>
            </div>
          </div>
        )}

        {/* Notes */}
        {appointment.notes && (
          <div>
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 mb-2"
            >
              <FileText className="w-4 h-4" />
              Session Notes
              {showNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showNotes && (
              <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 animate-in fade-in slide-in-from-top-2 duration-200">
                {appointment.notes}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        {showActions && isUpcoming && (
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {canJoin && appointment.session_type !== 'in_person' && (
              <Button
                onClick={() => onJoinSession?.(appointment.id)}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
              >
                <Video className="w-4 h-4 mr-2" />
                Join Session
              </Button>
            )}
            <Button onClick={() => onReschedule?.(appointment.id)} variant="outline" className="flex-1">
              <Edit className="w-4 h-4 mr-2" />
              Reschedule
            </Button>
            <Button onClick={() => onCancel?.(appointment.id)} variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
