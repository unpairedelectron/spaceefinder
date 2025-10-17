import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * POST /api/telehealth/session/[sessionId]/consent
 * Update recording consent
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
    const { role, consent } = body; // role: 'provider' or 'client', consent: boolean

    if (!role || !['provider', 'client'].includes(role) || typeof consent !== 'boolean') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid request. Required: role ("provider" or "client"), consent (boolean)' 
        },
        { status: 400 }
      );
    }

    // Update consent
    const result = await telehealthEngine.updateRecordingConsent(
      sessionId,
      user.id,
      role,
      consent
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Recording consent updated successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/telehealth/session/[sessionId]/consent:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
