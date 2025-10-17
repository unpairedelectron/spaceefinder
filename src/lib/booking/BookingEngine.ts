/**
 * Advanced Booking Engine
 * Handles appointment scheduling, availability management, conflict detection,
 * reminders, cancellations, and rescheduling.
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'
);

// ==================== Types ====================

export interface TimeSlot {
  start: Date;
  end: Date;
  available: boolean;
  providerId: string;
  slotId?: string;
}

export interface BookingRequest {
  providerId: string;
  userId: string;
  appointmentDate: Date;
  duration: number; // in minutes
  sessionType: 'video_call' | 'phone_call' | 'in_person' | 'chat';
  notes?: string;
  isFirstSession: boolean;
  urgency?: 'low' | 'medium' | 'high';
}

export interface BookingResult {
  success: boolean;
  appointmentId?: string;
  appointment?: any;
  error?: string;
  conflictingAppointments?: any[];
  suggestedSlots?: TimeSlot[];
}

export interface AvailabilityRequest {
  providerId: string;
  startDate: Date;
  endDate: Date;
  sessionType?: string;
  duration?: number;
}

export interface CancellationRequest {
  appointmentId: string;
  userId: string;
  reason?: string;
  cancelledBy: 'patient' | 'provider' | 'system';
}

export interface RescheduleRequest {
  appointmentId: string;
  userId: string;
  newDate: Date;
  reason?: string;
}

// ==================== Constants ====================

const DEFAULT_SLOT_DURATION = 60; // minutes
const BUFFER_TIME = 15; // minutes between appointments
const MAX_ADVANCE_BOOKING_DAYS = 90; // 3 months ahead
const MIN_ADVANCE_BOOKING_HOURS = 24; // Must book at least 24h ahead
const CANCELLATION_NOTICE_HOURS = 24; // Cancel at least 24h before

// Business hours (can be customized per provider)
const DEFAULT_BUSINESS_HOURS = {
  monday: { start: '09:00', end: '17:00' },
  tuesday: { start: '09:00', end: '17:00' },
  wednesday: { start: '09:00', end: '17:00' },
  thursday: { start: '09:00', end: '17:00' },
  friday: { start: '09:00', end: '17:00' },
  saturday: { start: '10:00', end: '14:00' },
  sunday: { start: null, end: null }, // Closed
};

// ==================== Main Booking Engine ====================

export class BookingEngine {
  /**
   * Create a new appointment booking
   */
  static async createBooking(request: BookingRequest): Promise<BookingResult> {
    try {
      // 1. Validate booking request
      const validation = await this.validateBooking(request);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error,
          conflictingAppointments: validation.conflicts,
          suggestedSlots: validation.suggestedSlots,
        };
      }

      // 2. Check provider availability
      const isAvailable = await this.checkProviderAvailability(
        request.providerId,
        request.appointmentDate,
        request.duration
      );

      if (!isAvailable.available) {
        return {
          success: false,
          error: isAvailable.reason,
          suggestedSlots: await this.findAlternativeSlots(
            request.providerId,
            request.appointmentDate,
            request.duration
          ),
        };
      }

      // 3. Create appointment in database
      const { data: appointment, error } = await supabase
        .from('appointments')
        .insert({
          provider_id: request.providerId,
          user_id: request.userId,
          appointment_date: request.appointmentDate.toISOString(),
          duration: request.duration,
          session_type: request.sessionType,
          status: 'scheduled',
          notes: request.notes,
          is_first_session: request.isFirstSession,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating appointment:', error);
        return {
          success: false,
          error: 'Failed to create appointment. Please try again.',
        };
      }

      // 4. Send confirmation notifications (async)
      this.sendBookingConfirmation(appointment).catch(console.error);

      // 5. Schedule reminder notifications
      this.scheduleReminders(appointment).catch(console.error);

      return {
        success: true,
        appointmentId: appointment.id,
        appointment,
      };
    } catch (error) {
      console.error('Booking error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
      };
    }
  }

  /**
   * Validate booking request
   */
  private static async validateBooking(
    request: BookingRequest
  ): Promise<{
    valid: boolean;
    error?: string;
    conflicts?: any[];
    suggestedSlots?: TimeSlot[];
  }> {
    const now = new Date();
    const appointmentDate = new Date(request.appointmentDate);

    // Check if date is in the past
    if (appointmentDate <= now) {
      return {
        valid: false,
        error: 'Cannot book appointments in the past',
      };
    }

    // Check minimum advance booking time
    const hoursDifference =
      (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursDifference < MIN_ADVANCE_BOOKING_HOURS) {
      return {
        valid: false,
        error: `Please book at least ${MIN_ADVANCE_BOOKING_HOURS} hours in advance`,
      };
    }

    // Check maximum advance booking time
    const daysDifference = Math.floor(hoursDifference / 24);
    if (daysDifference > MAX_ADVANCE_BOOKING_DAYS) {
      return {
        valid: false,
        error: `Cannot book more than ${MAX_ADVANCE_BOOKING_DAYS} days in advance`,
      };
    }

    // Check for conflicting appointments (user-side)
    const endTime = new Date(
      appointmentDate.getTime() + request.duration * 60 * 1000
    );

    const { data: userConflicts } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', request.userId)
      .in('status', ['scheduled', 'confirmed'])
      .gte('appointment_date', appointmentDate.toISOString())
      .lte('appointment_date', endTime.toISOString());

    if (userConflicts && userConflicts.length > 0) {
      return {
        valid: false,
        error: 'You have a conflicting appointment at this time',
        conflicts: userConflicts,
      };
    }

    // Validate duration
    if (request.duration < 15 || request.duration > 180) {
      return {
        valid: false,
        error: 'Session duration must be between 15 and 180 minutes',
      };
    }

    return { valid: true };
  }

  /**
   * Check if provider is available at the requested time
   */
  private static async checkProviderAvailability(
    providerId: string,
    appointmentDate: Date,
    duration: number
  ): Promise<{ available: boolean; reason?: string }> {
    // 1. Check provider's business hours
    const dayOfWeek = appointmentDate
      .toLocaleDateString('en-US', { weekday: 'long' })
      .toLowerCase();
    const businessHours =
      DEFAULT_BUSINESS_HOURS[dayOfWeek as keyof typeof DEFAULT_BUSINESS_HOURS];

    if (!businessHours.start || !businessHours.end) {
      return {
        available: false,
        reason: 'Provider is not available on this day',
      };
    }

    const appointmentTime = appointmentDate.toTimeString().slice(0, 5);
    if (
      appointmentTime < businessHours.start ||
      appointmentTime >= businessHours.end
    ) {
      return {
        available: false,
        reason: `Provider is only available from ${businessHours.start} to ${businessHours.end}`,
      };
    }

    // 2. Check for existing appointments (provider-side)
    const endTime = new Date(appointmentDate.getTime() + duration * 60 * 1000);
    const bufferStart = new Date(
      appointmentDate.getTime() - BUFFER_TIME * 60 * 1000
    );
    const bufferEnd = new Date(endTime.getTime() + BUFFER_TIME * 60 * 1000);

    const { data: providerAppointments } = await supabase
      .from('appointments')
      .select('*')
      .eq('provider_id', providerId)
      .in('status', ['scheduled', 'confirmed'])
      .gte('appointment_date', bufferStart.toISOString())
      .lte('appointment_date', bufferEnd.toISOString());

    if (providerAppointments && providerAppointments.length > 0) {
      return {
        available: false,
        reason: 'Provider has another appointment at this time',
      };
    }

    // 3. Check provider's custom availability/time-off
    // (This would query a provider_availability table in production)
    // For now, we'll assume provider is available if no conflicts

    return { available: true };
  }

  /**
   * Find alternative time slots if requested time is unavailable
   */
  private static async findAlternativeSlots(
    providerId: string,
    requestedDate: Date,
    duration: number,
    numSlots: number = 5
  ): Promise<TimeSlot[]> {
    const slots: TimeSlot[] = [];
    const searchDate = new Date(requestedDate);
    searchDate.setHours(0, 0, 0, 0);

    // Search for next 7 days
    for (let day = 0; day < 7 && slots.length < numSlots; day++) {
      const currentDate = new Date(searchDate);
      currentDate.setDate(currentDate.getDate() + day);

      const daySlots = await this.getAvailableSlotsForDay(
        providerId,
        currentDate,
        duration
      );

      slots.push(...daySlots.slice(0, numSlots - slots.length));
    }

    return slots;
  }

  /**
   * Get all available slots for a specific day
   */
  private static async getAvailableSlotsForDay(
    providerId: string,
    date: Date,
    duration: number
  ): Promise<TimeSlot[]> {
    const slots: TimeSlot[] = [];
    const dayOfWeek = date
      .toLocaleDateString('en-US', { weekday: 'long' })
      .toLowerCase();
    const businessHours =
      DEFAULT_BUSINESS_HOURS[dayOfWeek as keyof typeof DEFAULT_BUSINESS_HOURS];

    if (!businessHours.start || !businessHours.end) {
      return slots; // Not available on this day
    }

    // Parse business hours
    const [startHour, startMinute] = businessHours.start.split(':').map(Number);
    const [endHour, endMinute] = businessHours.end.split(':').map(Number);

    // Get existing appointments for this day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const { data: appointments } = await supabase
      .from('appointments')
      .select('appointment_date, duration')
      .eq('provider_id', providerId)
      .in('status', ['scheduled', 'confirmed'])
      .gte('appointment_date', dayStart.toISOString())
      .lte('appointment_date', dayEnd.toISOString());

    // Generate potential slots
    const slotStart = new Date(date);
    slotStart.setHours(startHour, startMinute, 0, 0);
    const slotEnd = new Date(date);
    slotEnd.setHours(endHour, endMinute, 0, 0);

    let currentSlot = new Date(slotStart);

    while (currentSlot.getTime() + duration * 60 * 1000 <= slotEnd.getTime()) {
      const slotEndTime = new Date(
        currentSlot.getTime() + duration * 60 * 1000
      );

      // Check if slot conflicts with existing appointments
      const hasConflict = appointments?.some((apt) => {
        const aptStart = new Date(apt.appointment_date);
        const aptEnd = new Date(
          aptStart.getTime() + (apt.duration || DEFAULT_SLOT_DURATION) * 60 * 1000
        );

        return (
          (currentSlot >= aptStart && currentSlot < aptEnd) ||
          (slotEndTime > aptStart && slotEndTime <= aptEnd) ||
          (currentSlot <= aptStart && slotEndTime >= aptEnd)
        );
      });

      if (!hasConflict) {
        slots.push({
          start: new Date(currentSlot),
          end: slotEndTime,
          available: true,
          providerId,
        });
      }

      // Move to next slot (with buffer)
      currentSlot = new Date(
        currentSlot.getTime() + (duration + BUFFER_TIME) * 60 * 1000
      );
    }

    return slots;
  }

  /**
   * Get provider availability for a date range
   */
  static async getAvailability(
    request: AvailabilityRequest
  ): Promise<TimeSlot[]> {
    const slots: TimeSlot[] = [];
    const duration = request.duration || DEFAULT_SLOT_DURATION;
    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);

    let currentDate = new Date(startDate);
    currentDate.setHours(0, 0, 0, 0);

    while (currentDate <= endDate) {
      const daySlots = await this.getAvailableSlotsForDay(
        request.providerId,
        currentDate,
        duration
      );

      slots.push(...daySlots);

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return slots;
  }

  /**
   * Cancel an appointment
   */
  static async cancelAppointment(
    request: CancellationRequest
  ): Promise<BookingResult> {
    try {
      // 1. Fetch appointment
      const { data: appointment, error: fetchError } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', request.appointmentId)
        .single();

      if (fetchError || !appointment) {
        return {
          success: false,
          error: 'Appointment not found',
        };
      }

      // 2. Check if user has permission to cancel
      if (
        request.cancelledBy === 'patient' &&
        appointment.user_id !== request.userId
      ) {
        return {
          success: false,
          error: 'You do not have permission to cancel this appointment',
        };
      }

      // 3. Check cancellation policy (24h notice)
      const appointmentDate = new Date(appointment.appointment_date);
      const now = new Date();
      const hoursUntilAppointment =
        (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (
        hoursUntilAppointment < CANCELLATION_NOTICE_HOURS &&
        request.cancelledBy === 'patient'
      ) {
        return {
          success: false,
          error: `Cancellations require at least ${CANCELLATION_NOTICE_HOURS} hours notice`,
        };
      }

      // 4. Update appointment status
      const { data: updatedAppointment, error: updateError } = await supabase
        .from('appointments')
        .update({
          status: 'cancelled',
          cancellation_reason: request.reason,
          cancelled_by: request.cancelledBy,
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', request.appointmentId)
        .select()
        .single();

      if (updateError) {
        console.error('Error cancelling appointment:', updateError);
        return {
          success: false,
          error: 'Failed to cancel appointment',
        };
      }

      // 5. Send cancellation notifications
      this.sendCancellationNotification(updatedAppointment).catch(console.error);

      return {
        success: true,
        appointment: updatedAppointment,
      };
    } catch (error) {
      console.error('Cancellation error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred',
      };
    }
  }

  /**
   * Reschedule an appointment
   */
  static async rescheduleAppointment(
    request: RescheduleRequest
  ): Promise<BookingResult> {
    try {
      // 1. Fetch existing appointment
      const { data: appointment, error: fetchError } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', request.appointmentId)
        .single();

      if (fetchError || !appointment) {
        return {
          success: false,
          error: 'Appointment not found',
        };
      }

      // 2. Check permission
      if (appointment.user_id !== request.userId) {
        return {
          success: false,
          error: 'You do not have permission to reschedule this appointment',
        };
      }

      // 3. Validate new date
      const validation = await this.validateBooking({
        providerId: appointment.provider_id,
        userId: appointment.user_id,
        appointmentDate: request.newDate,
        duration: appointment.duration || DEFAULT_SLOT_DURATION,
        sessionType: appointment.session_type,
        isFirstSession: appointment.is_first_session || false,
      });

      if (!validation.valid) {
        return {
          success: false,
          error: validation.error,
          suggestedSlots: validation.suggestedSlots,
        };
      }

      // 4. Check availability
      const isAvailable = await this.checkProviderAvailability(
        appointment.provider_id,
        request.newDate,
        appointment.duration || DEFAULT_SLOT_DURATION
      );

      if (!isAvailable.available) {
        return {
          success: false,
          error: isAvailable.reason,
          suggestedSlots: await this.findAlternativeSlots(
            appointment.provider_id,
            request.newDate,
            appointment.duration || DEFAULT_SLOT_DURATION
          ),
        };
      }

      // 5. Update appointment
      const { data: updatedAppointment, error: updateError } = await supabase
        .from('appointments')
        .update({
          appointment_date: request.newDate.toISOString(),
          reschedule_reason: request.reason,
          rescheduled_at: new Date().toISOString(),
        })
        .eq('id', request.appointmentId)
        .select()
        .single();

      if (updateError) {
        console.error('Error rescheduling appointment:', updateError);
        return {
          success: false,
          error: 'Failed to reschedule appointment',
        };
      }

      // 6. Send reschedule notifications
      this.sendRescheduleNotification(updatedAppointment).catch(console.error);

      // 7. Update reminders
      this.scheduleReminders(updatedAppointment).catch(console.error);

      return {
        success: true,
        appointment: updatedAppointment,
      };
    } catch (error) {
      console.error('Reschedule error:', error);
      return {
        success: false,
        error: 'An unexpected error occurred',
      };
    }
  }

  /**
   * Get user's upcoming appointments
   */
  static async getUserAppointments(
    userId: string,
    includeHistory: boolean = false
  ): Promise<any[]> {
    const query = supabase
      .from('appointments')
      .select(
        `
        *,
        provider:mental_health_providers(
          id,
          name,
          type,
          specialties,
          location,
          profile_image_url
        )
      `
      )
      .eq('user_id', userId)
      .order('appointment_date', { ascending: true });

    if (!includeHistory) {
      query.gte('appointment_date', new Date().toISOString());
      query.in('status', ['scheduled', 'confirmed']);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching appointments:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Get provider's appointments
   */
  static async getProviderAppointments(
    providerId: string,
    date?: Date
  ): Promise<any[]> {
    const query = supabase
      .from('appointments')
      .select(
        `
        *,
        user:user_profiles(
          id,
          full_name,
          email
        )
      `
      )
      .eq('provider_id', providerId)
      .in('status', ['scheduled', 'confirmed'])
      .order('appointment_date', { ascending: true });

    if (date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      query.gte('appointment_date', dayStart.toISOString());
      query.lte('appointment_date', dayEnd.toISOString());
    } else {
      query.gte('appointment_date', new Date().toISOString());
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching provider appointments:', error);
      return [];
    }

    return data || [];
  }

  // ==================== Notification Methods ====================

  private static async sendBookingConfirmation(appointment: any): Promise<void> {
    console.log('📧 Sending booking confirmation for appointment:', appointment.id);
    // TODO: Integrate with email service (SendGrid, Resend, etc.)
    // TODO: Send push notification
    // TODO: Send SMS reminder
  }

  private static async sendCancellationNotification(
    appointment: any
  ): Promise<void> {
    console.log('📧 Sending cancellation notification for:', appointment.id);
    // TODO: Integrate with notification service
  }

  private static async sendRescheduleNotification(
    appointment: any
  ): Promise<void> {
    console.log('📧 Sending reschedule notification for:', appointment.id);
    // TODO: Integrate with notification service
  }

  private static async scheduleReminders(appointment: any): Promise<void> {
    console.log('⏰ Scheduling reminders for appointment:', appointment.id);
    // TODO: Schedule 24h reminder
    // TODO: Schedule 1h reminder
    // TODO: Use job queue (Bull, BullMQ) for delayed notifications
  }
}

export default BookingEngine;
