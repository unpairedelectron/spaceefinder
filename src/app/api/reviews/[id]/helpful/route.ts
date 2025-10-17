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

// POST /api/reviews/[id]/helpful - Mark review as helpful
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const supabase = getSupabaseClient();

    // Check if user already voted on this review
    const { data: existingVote } = await supabase
      .from('review_helpful_votes')
      .select('id')
      .eq('review_id', params.id)
      .eq('user_id', (session.user as any).id)
      .single();

    if (existingVote) {
      // Remove vote (toggle)
      await supabase
        .from('review_helpful_votes')
        .delete()
        .eq('id', (existingVote as any).id);

      return NextResponse.json({ helpful: false });
    }

    // Add helpful vote
    const { error } = await (supabase as any)
      .from('review_helpful_votes')
      .insert({
        review_id: params.id,
        user_id: (session.user as any).id,
      });

    if (error) {
      console.error('Error adding helpful vote:', error);
      return NextResponse.json(
        { error: 'Failed to mark review as helpful' },
        { status: 500 }
      );
    }

    return NextResponse.json({ helpful: true });
  } catch (error) {
    console.error('Error marking review helpful:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
