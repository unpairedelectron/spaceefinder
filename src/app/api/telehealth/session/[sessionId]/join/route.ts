import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * POST /api/telehealth/session/[sessionId]/join
 * Join a telehealth session
 */
export async function POST(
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
    const body = await request.json();
    const { role } = body; // 'provider' or 'client'

    if (!role || !['provider', 'client'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role. Must be "provider" or "client"' },
        { status: 400 }
      );
    }

    // Join session
    const result = await telehealthEngine.joinSession(sessionId, user.id, role);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      roomUrl: result.roomUrl,
      token: result.token,
      message: 'Successfully joined session',
    });
  } catch (error) {
    console.error('Error in POST /api/telehealth/session/[sessionId]/join:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
