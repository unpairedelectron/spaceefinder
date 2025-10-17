import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * POST /api/telehealth/session/[sessionId]/end
 * End a telehealth session (provider only)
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

    // Get provider ID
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

    // End session
    const result = await telehealthEngine.endSession(sessionId, provider.id);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Session ended successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/telehealth/session/[sessionId]/end:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
