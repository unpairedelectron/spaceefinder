import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * GET /api/telehealth/session/[sessionId]
 * Get details for a specific session
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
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

    const { sessionId } = params;
    const session = await telehealthEngine.getSession(sessionId);

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Session not found' },
        { status: 404 }
      );
    }

    // Verify user is authorized (provider or client)
    const isProvider = await supabase
      .from('mental_health_providers')
      .select('id')
      .eq('id', session.providerId)
      .eq('created_by', user.id)
      .single();

    const isClient = session.clientId === user.id;

    if (!isProvider.data && !isClient) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to view this session' },
        { status: 403 }
      );
    }

    // Check if session is joinable
    const joinability = telehealthEngine.isSessionJoinable(session);

    return NextResponse.json({
      success: true,
      session,
      joinable: joinability.joinable,
      joinabilityReason: joinability.reason,
    });
  } catch (error) {
    console.error('Error in GET /api/telehealth/session/[sessionId]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
