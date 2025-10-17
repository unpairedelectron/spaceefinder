import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * POST /api/telehealth/session
 * Create a new telehealth session for an appointment
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const telehealthEngine = new TelehealthEngine(supabase);

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { appointmentId, clientId, scheduledStartTime, duration, recordingEnabled } = body;

    // Validate input
    if (!appointmentId || !clientId || !scheduledStartTime || !duration) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: appointmentId, clientId, scheduledStartTime, duration' 
        },
        { status: 400 }
      );
    }

    // Get provider ID from user
    const { data: provider } = await supabase
      .from('mental_health_providers')
      .select('id')
      .eq('created_by', user.id)
      .single();

    if (!provider) {
      return NextResponse.json(
        { success: false, error: 'Provider not found' },
        { status: 404 }
      );
    }

    // Create session
    const result = await telehealthEngine.createSession({
      appointmentId,
      providerId: provider.id,
      clientId,
      scheduledStartTime: new Date(scheduledStartTime),
      duration: parseInt(duration),
      recordingEnabled: recordingEnabled || false,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      session: result.session,
      message: 'Telehealth session created successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/telehealth/session:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/telehealth/session
 * Get sessions for the current user (provider or client)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const telehealthEngine = new TelehealthEngine(supabase);

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') as any;
    const role = searchParams.get('role') || 'client';
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    let sessions;

    if (role === 'provider') {
      // Get provider sessions
      const { data: provider } = await supabase
        .from('mental_health_providers')
        .select('id')
        .eq('created_by', user.id)
        .single();

      if (!provider) {
        return NextResponse.json(
          { success: false, error: 'Provider not found' },
          { status: 404 }
        );
      }

      sessions = await telehealthEngine.getProviderSessions(provider.id, {
        status,
        limit,
        offset,
      });
    } else {
      // Get client sessions
      sessions = await telehealthEngine.getClientSessions(user.id, {
        status,
        limit,
        offset,
      });
    }

    return NextResponse.json({
      success: true,
      sessions,
      role,
    });
  } catch (error) {
    console.error('Error in GET /api/telehealth/session:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
