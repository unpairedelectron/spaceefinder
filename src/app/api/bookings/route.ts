/**
 * Booking API - Create, manage, and query appointments
 * POST /api/bookings - Create new booking
 * GET /api/bookings - Get user's bookings
 */

import { NextRequest, NextResponse } from 'next/server';
import { BookingEngine } from '@/lib/booking/BookingEngine';
import type { BookingRequest } from '@/lib/booking/BookingEngine';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

/**
 * POST - Create a new appointment booking
 */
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
    const {
      providerId,
      appointmentDate,
      duration = 60,
      sessionType,
      notes,
      isFirstSession = false,
      urgency = 'medium',
    } = body;

    // 3. Validate required fields
    if (!providerId || !appointmentDate || !sessionType) {
      return NextResponse.json(
        {
          error: 'Missing required fields',
          required: ['providerId', 'appointmentDate', 'sessionType'],
        },
        { status: 400 }
      );
    }

    // 4. Create booking request
    const bookingRequest: BookingRequest = {
      providerId,
      userId: session.user.id,
      appointmentDate: new Date(appointmentDate),
      duration,
      sessionType,
      notes,
      isFirstSession,
      urgency,
    };

    // 5. Create booking
    const result = await BookingEngine.createBooking(bookingRequest);

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error,
          conflictingAppointments: result.conflictingAppointments,
          suggestedSlots: result.suggestedSlots,
        },
        { status: 409 }
      );
    }

    // 6. Return success response
    return NextResponse.json(
      {
        success: true,
        appointment: result.appointment,
        appointmentId: result.appointmentId,
        message: 'Appointment booked successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Booking API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET - Get user's appointments
 */
export async function GET(request: NextRequest) {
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

    // 2. Parse query parameters
    const { searchParams } = new URL(request.url);
    const includeHistory = searchParams.get('includeHistory') === 'true';

    // 3. Fetch appointments
    const appointments = await BookingEngine.getUserAppointments(
      session.user.id,
      includeHistory
    );

    // 4. Return appointments
    return NextResponse.json({
      success: true,
      appointments,
      count: appointments.length,
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
