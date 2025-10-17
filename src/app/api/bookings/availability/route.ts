/**
 * Booking Availability API
 * GET /api/bookings/availability - Get provider's available time slots
 */

import { NextRequest, NextResponse } from 'next/server';
import { BookingEngine } from '@/lib/booking/BookingEngine';
import type { AvailabilityRequest } from '@/lib/booking/BookingEngine';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const providerId = searchParams.get('providerId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const duration = searchParams.get('duration');
    const sessionType = searchParams.get('sessionType');

    // Validate required parameters
    if (!providerId || !startDate || !endDate) {
      return NextResponse.json(
        {
          error: 'Missing required parameters',
          required: ['providerId', 'startDate', 'endDate'],
        },
        { status: 400 }
      );
    }

    // Build availability request
    const availabilityRequest: AvailabilityRequest = {
      providerId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      duration: duration ? parseInt(duration) : undefined,
      sessionType: sessionType || undefined,
    };

    // Get availability
    const slots = await BookingEngine.getAvailability(availabilityRequest);

    // Group slots by date for easier client-side handling
    const slotsByDate: Record<string, typeof slots> = {};
    slots.forEach((slot) => {
      const dateKey = slot.start.toISOString().split('T')[0];
      if (!slotsByDate[dateKey]) {
        slotsByDate[dateKey] = [];
      }
      slotsByDate[dateKey].push(slot);
    });

    return NextResponse.json({
      success: true,
      slots,
      slotsByDate,
      totalSlots: slots.length,
      dateRange: {
        start: startDate,
        end: endDate,
      },
    });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
