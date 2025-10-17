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

// GET /api/users/[id]/checklists - Get user's checklists
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = getSupabaseClient();
    
    const { data: checklists, error } = await supabase
      .from('checklists')
      .select(`
        *,
        checklist_spaces (
          space_id,
          completed,
          spaces (
            name,
            address,
            category
          )
        )
      `)
      .eq('user_id', params.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching checklists:', error);
      return NextResponse.json(
        { error: 'Failed to fetch checklists' },
        { status: 500 }
      );
    }

    return NextResponse.json(checklists);
  } catch (error) {
    console.error('Error fetching checklists:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
