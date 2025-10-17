import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CommunityEngine } from '@/lib/community/CommunityEngine';

/**
 * GET /api/community/replies
 * Fetch replies for a specific post
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();

    const searchParams = request.nextUrl.searchParams;
    const postId = searchParams.get('postId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    if (!postId) {
      return NextResponse.json(
        { success: false, error: 'Missing postId parameter' },
        { status: 400 }
      );
    }

    const { data: replies, error } = await supabase
      .from('post_replies')
      .select(`
        *,
        author:user_profiles!post_replies_author_id_fkey(
          id,
          full_name,
          avatar_url
        )
      `)
      .eq('post_id', postId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: true })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      console.error('Error fetching replies:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch replies' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      replies: replies || [],
      page,
      limit,
    });
  } catch (error) {
    console.error('Error in GET /api/community/replies:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/community/replies
 * Create a new reply to a post
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const communityEngine = new CommunityEngine(supabase);

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { postId, content, parentReplyId } = body;

    // Validate input
    if (!postId || !content) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: postId, content' },
        { status: 400 }
      );
    }

    // Create reply
    const result = await communityEngine.createReply({
      postId,
      authorId: user.id,
      content,
      parentReplyId,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      reply: result.reply,
      message: 'Reply created successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/community/replies:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/community/replies
 * Update a reply (edit or toggle like)
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = createClient();
    const communityEngine = new CommunityEngine(supabase);

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { replyId, action, content } = body;

    if (!replyId || !action) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: replyId, action' },
        { status: 400 }
      );
    }

    // Handle like toggle
    if (action === 'like') {
      const result = await communityEngine.toggleLike(
        'reply',
        replyId,
        user.id
      );
      return NextResponse.json({
        success: true,
        liked: result.liked,
        likeCount: result.likeCount,
      });
    }

    // Handle reply edit
    if (action === 'edit') {
      // Verify ownership
      const { data: reply } = await supabase
        .from('post_replies')
        .select('author_id')
        .eq('id', replyId)
        .single();

      if (!reply || reply.author_id !== user.id) {
        return NextResponse.json(
          { success: false, error: 'Not authorized to edit this reply' },
          { status: 403 }
        );
      }

      const { error } = await supabase
        .from('post_replies')
        .update({
          content,
          updated_at: new Date().toISOString(),
        })
        .eq('id', replyId);

      if (error) {
        return NextResponse.json(
          { success: false, error: 'Failed to update reply' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Reply updated successfully',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in PATCH /api/community/replies:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/community/replies
 * Delete a reply (soft delete)
 */
export async function DELETE(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const replyId = searchParams.get('replyId');

    if (!replyId) {
      return NextResponse.json(
        { success: false, error: 'Missing replyId parameter' },
        { status: 400 }
      );
    }

    // Verify ownership
    const { data: reply } = await supabase
      .from('post_replies')
      .select('author_id')
      .eq('id', replyId)
      .single();

    if (!reply || reply.author_id !== user.id) {
      return NextResponse.json(
        { success: false, error: 'Not authorized to delete this reply' },
        { status: 403 }
      );
    }

    // Soft delete
    const { error } = await supabase
      .from('post_replies')
      .update({
        is_deleted: true,
        deleted_at: new Date().toISOString(),
      })
      .eq('id', replyId);

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete reply' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Reply deleted successfully',
    });
  } catch (error) {
    console.error('Error in DELETE /api/community/replies:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
