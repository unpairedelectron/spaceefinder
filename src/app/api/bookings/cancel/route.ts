/**
 * Cancel Appointment API
 * POST /api/bookings/cancel - Cancel an appointment
 */

import { NextRequest, NextResponse } from 'next/server';
import { BookingEngine } from '@/lib/booking/BookingEngine';
import type { CancellationRequest } from '@/lib/booking/BookingEngine';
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
    const { appointmentId, reason } = body;

    // 3. Validate required fields
    if (!appointmentId) {
      return NextResponse.json(
        { error: 'Missing appointmentId' },
        { status: 400 }
      );
    }

    // 4. Create cancellation request
    const cancellationRequest: CancellationRequest = {
      appointmentId,
      userId: session.user.id,
      reason,
      cancelledBy: 'patient',
    };

    // 5. Cancel appointment
    const result = await BookingEngine.cancelAppointment(cancellationRequest);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    // 6. Return success response
    return NextResponse.json({
      success: true,
      appointment: result.appointment,
      message: 'Appointment cancelled successfully',
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
