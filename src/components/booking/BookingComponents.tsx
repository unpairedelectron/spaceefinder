/**
 * Booking Components
 * UI components for appointment booking, calendar, and management
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// ==================== Types ====================

interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  providerId: string;
}

interface Appointment {
  id: string;
  provider_id: string;
  appointment_date: string;
  duration: number;
  session_type: string;
  status: string;
  notes?: string;
  provider?: {
    id: string;
    name: string;
    type: string;
    specialties: string[];
    profile_image_url?: string;
  };
}

// ==================== Booking Calendar Component ====================

interface BookingCalendarProps {
  providerId: string;
  onSlotSelect: (slot: TimeSlot) => void;
  selectedDate?: Date;
  sessionType?: string;
  duration?: number;
}

export function BookingCalendar({
  providerId,
  onSlotSelect,
  selectedDate,
  sessionType,
  duration = 60,
}: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(
    selectedDate || null
  );
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch availability when day is selected
  useEffect(() => {
    if (selectedDay) {
      fetchAvailability(selectedDay);
    }
  }, [selectedDay, providerId, duration]);

  const fetchAvailability = async (date: Date) => {
    setLoading(true);
    try {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      const params = new URLSearchParams({
        providerId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        duration: duration.toString(),
      });

      if (sessionType) {
        params.append('sessionType', sessionType);
      }

      const response = await fetch(`/api/bookings/availability?${params}`);
      const data = await response.json();

      if (data.success) {
        setAvailableSlots(
          data.slots.map((slot: any) => ({
            ...slot,
            start: new Date(slot.start),
            end: new Date(slot.end),
          }))
        );
      }
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const handlePreviousMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const handleDayClick = (day: number) => {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    setSelectedDay(date);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  const isPast = (day: number) => {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">
          {currentMonth.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handlePreviousMonth}
            className="px-3 py-1 rounded hover:bg-gray-100"
          >
            ←
          </button>
          <button
            onClick={handleNextMonth}
            className="px-3 py-1 rounded hover:bg-gray-100"
          >
            →
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-600">
            {day}
          </div>
        ))}

        {/* Empty cells for days before month starts */}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Days of month */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isSelected =
            selectedDay?.getDate() === day &&
            selectedDay?.getMonth() === currentMonth.getMonth() &&
            selectedDay?.getFullYear() === currentMonth.getFullYear();

          return (
            <button
              key={day}
              onClick={() => !isPast(day) && handleDayClick(day)}
              disabled={isPast(day)}
              className={`
                p-2 text-center rounded-lg transition-colors
                ${isSelected ? 'bg-blue-600 text-white' : ''}
                ${isToday(day) && !isSelected ? 'bg-blue-50 text-blue-600' : ''}
                ${isPast(day) ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-100'}
                ${!isPast(day) && !isSelected ? 'text-gray-900' : ''}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Available Time Slots */}
      {selectedDay && (
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">
            Available times for{' '}
            {selectedDay.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </h4>

          {loading ? (
            <div className="text-center py-8 text-gray-900">
              Loading available slots...
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="text-center py-8 text-gray-900">
              No available slots for this day
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => onSlotSelect(slot)}
                  className="px-4 py-2 border rounded-lg hover:bg-blue-50 hover:border-blue-500 transition-colors text-sm"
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
  );
}

// ==================== Booking Form Component ====================

interface BookingFormProps {
  providerId: string;
  providerName: string;
  onSuccess?: (appointmentId: string) => void;
  onCancel?: () => void;
}

export function BookingForm({
  providerId,
  providerName,
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const router = useRouter();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [sessionType, setSessionType] = useState<string>('video_call');
  const [duration, setDuration] = useState<number>(60);
  const [notes, setNotes] = useState('');
  const [isFirstSession, setIsFirstSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId,
          appointmentDate: selectedSlot.start.toISOString(),
          duration,
          sessionType,
          notes,
          isFirstSession,
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (onSuccess) {
          onSuccess(data.appointmentId);
        } else {
          router.push(`/appointments/${data.appointmentId}`);
        }
      } else {
        setError(data.error || 'Failed to book appointment');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6">
          Book Appointment with {providerName}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Session Type */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Session Type *
            </label>
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="video_call">Video Call</option>
              <option value="phone_call">Phone Call</option>
              <option value="in_person">In-Person</option>
              <option value="chat">Chat</option>
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Session Duration *
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes (Standard)</option>
              <option value={90}>90 minutes</option>
            </select>
          </div>

          {/* Calendar */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Date & Time *
            </label>
            <BookingCalendar
              providerId={providerId}
              onSlotSelect={handleSlotSelect}
              sessionType={sessionType}
              duration={duration}
            />
            {selectedSlot && (
              <div className="mt-2 p-3 bg-blue-50 rounded-lg text-sm">
                <strong>Selected:</strong>{' '}
                {selectedSlot.start.toLocaleString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific concerns or topics you'd like to discuss..."
              rows={4}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* First Session Checkbox */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="firstSession"
              checked={isFirstSession}
              onChange={(e) => setIsFirstSession(e.target.checked)}
              className="w-4 h-4 text-blue-600"
            />
            <label htmlFor="firstSession" className="ml-2 text-sm">
              This is my first session with this provider
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading || !selectedSlot}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ==================== Appointment Card Component ====================

interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
}

export function AppointmentCard({
  appointment,
  onCancel,
  onReschedule,
}: AppointmentCardProps) {
  const appointmentDate = new Date(appointment.appointment_date);
  const now = new Date();
  const isPast = appointmentDate < now;
  const isUpcoming = !isPast && appointment.status === 'scheduled';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case 'video_call':
        return '📹';
      case 'phone_call':
        return '📞';
      case 'in_person':
        return '🏥';
      case 'chat':
        return '💬';
      default:
        return '📅';
    }
  };

  return (
    <div className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-lg">
              {appointment.provider?.name || 'Provider'}
            </h3>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                appointment.status
              )}`}
            >
              {appointment.status}
            </span>
          </div>
          <p className="text-sm text-gray-600">
            {appointment.provider?.type?.replace('_', ' ')}
          </p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-lg">{getSessionTypeIcon(appointment.session_type)}</span>
          <span className="text-gray-700">
            {appointment.session_type.replace('_', ' ')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-lg">📅</span>
          <span className="text-gray-700">
            {appointmentDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-lg">🕐</span>
          <span className="text-gray-700">
            {appointmentDate.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}{' '}
            ({appointment.duration} minutes)
          </span>
        </div>

        {appointment.notes && (
          <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
            <strong>Notes:</strong> {appointment.notes}
          </div>
        )}
      </div>

      {isUpcoming && (
        <div className="flex gap-2 mt-4 pt-4 border-t">
          {onReschedule && (
            <button
              onClick={() => onReschedule(appointment.id)}
              className="flex-1 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
            >
              Reschedule
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(appointment.id)}
              className="flex-1 px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==================== Appointments List Component ====================

interface AppointmentsListProps {
  userId: string;
  showHistory?: boolean;
}

export function AppointmentsList({
  userId,
  showHistory = false,
}: AppointmentsListProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchAppointments();
  }, [userId, showHistory]);

  const fetchAppointments = async () => {
    try {
      const params = new URLSearchParams();
      if (showHistory) params.append('includeHistory', 'true');

      const response = await fetch(`/api/bookings?${params}`);
      const data = await response.json();

      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (appointmentId: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      const response = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId }),
      });

      const data = await response.json();

      if (data.success) {
        fetchAppointments(); // Refresh list
      } else {
        alert(data.error || 'Failed to cancel appointment');
      }
    } catch (error) {
      alert('An unexpected error occurred');
    }
  };

  const handleReschedule = (appointmentId: string) => {
    router.push(`/appointments/${appointmentId}/reschedule`);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading appointments...</p>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-600 text-lg mb-4">No appointments found</p>
        <button
          onClick={() => router.push('/search')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Find a Provider
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          onCancel={handleCancel}
          onReschedule={handleReschedule}
        />
      ))}
    </div>
  );
}
