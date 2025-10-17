/**
 * Reschedule Appointment API
 * POST /api/bookings/reschedule - Reschedule an appointment
 */

import { NextRequest, NextResponse } from 'next/server';
import { BookingEngine } from '@/lib/booking/BookingEngine';
import type { RescheduleRequest } from '@/lib/booking/BookingEngine';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    // 1. Authenticate user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized - Please sign in' },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body = await request.json();
    const { appointmentId, newDate, reason } = body;

    // 3. Validate required fields
    if (!appointmentId || !newDate) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['appointmentId', 'newDate'],
        },
        { status: 400 }
      );
    }

    // 4. Create reschedule request
    const rescheduleRequest: RescheduleRequest = {
      appointmentId,
      userId: session.user.id,
      newDate: new Date(newDate),
      reason,
    };

    // 5. Reschedule appointment
    const result = await BookingEngine.rescheduleAppointment(rescheduleRequest);

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error,
          suggestedSlots: result.suggestedSlots,
        },
        { status: 409 }
      );
    }

    // 6. Return success response
    return NextResponse.json({
      success: true,
      appointment: result.appointment,
      message: 'Appointment rescheduled successfully',
    });
  } catch (error) {
    console.error('Reschedule appointment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
