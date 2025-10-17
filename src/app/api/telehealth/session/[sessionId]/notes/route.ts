import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TelehealthEngine } from '@/lib/telehealth/TelehealthEngine';

/**
 * POST /api/telehealth/session/[sessionId]/notes
 * Add session notes (provider only)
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
    const { notes } = body;

    if (!notes) {
      return NextResponse.json(
        { success: false, error: 'Notes content is required' },
        { status: 400 }
      );
    }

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

    // Add notes
    const result = await telehealthEngine.addSessionNotes(
      sessionId,
      provider.id,
      notes
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Session notes added successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/telehealth/session/[sessionId]/notes:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/telehealth/session/[sessionId]/notes
 * Get session notes (provider only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const supabase = createClient();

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

    // Get notes
    const { data: notes, error } = await supabase
      .from('session_notes')
      .select('*')
      .eq('session_id', sessionId)
      .eq('provider_id', provider.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching session notes:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch notes' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      notes: notes || [],
    });
  } catch (error) {
    console.error('Error in GET /api/telehealth/session/[sessionId]/notes:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
