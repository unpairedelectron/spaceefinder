import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database-types';

// Initialize Supabase client
function getSupabaseClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// POST /api/users/checklists - Create a new checklist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, space_ids } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Checklist name is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    // Create checklist
    const { data: checklist, error } = await ((supabase as any)
      .from('checklists')
      .insert({
        user_id: (session.user as any).id,
        name: name,
        description: description || null,
      })
      .select()
      .single());

    if (error) {
      console.error('Error creating checklist:', error);
      return NextResponse.json(
        { error: 'Failed to create checklist' },
        { status: 500 }
      );
    }

    // Add spaces to checklist
    if (space_ids && Array.isArray(space_ids) && space_ids.length > 0) {
      const checklistSpaces = space_ids.map(spaceId => ({
        checklist_id: checklist.id,
        space_id: spaceId,
        completed: false,
      }));

      await (supabase as any)
        .from('checklist_spaces')
        .insert(checklistSpaces);
    }

    return NextResponse.json(checklist, { status: 201 });
  } catch (error) {
    console.error('Error creating checklist:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
