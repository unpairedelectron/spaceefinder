import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CommunityEngine } from '@/lib/community/CommunityEngine';

/**
 * GET /api/community/posts
 * Fetch forum posts with filtering and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const communityEngine = new CommunityEngine(supabase);

    const searchParams = request.nextUrl.searchParams;
    const categoryId = searchParams.get('categoryId');
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Check authentication for user-specific requests
    const { data: { user } } = await supabase.auth.getUser();

    if (categoryId) {
      // Get posts by category
      const posts = await communityEngine.getPostsByCategory(
        categoryId,
        page,
        limit
      );
      return NextResponse.json({
        success: true,
        posts,
        page,
        limit,
      });
    }

    if (userId && user) {
      // Get user's activity
      const activity = await communityEngine.getUserActivity(userId);
      return NextResponse.json({
        success: true,
        activity,
      });
    }

    // Default: get all recent posts
    const { data: posts, error } = await supabase
      .from('forum_posts')
      .select(`
        *,
        author:user_profiles!forum_posts_author_id_fkey(
          id,
          full_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      console.error('Error fetching posts:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch posts' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      posts: posts || [],
      page,
      limit,
    });
  } catch (error) {
    console.error('Error in GET /api/community/posts:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/community/posts
 * Create a new forum post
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
    const { title, content, categoryId, tags } = body;

    // Validate input
    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: title, content, categoryId' },
        { status: 400 }
      );
    }

    // Create post
    const result = await communityEngine.createPost({
      authorId: user.id,
      title,
      content,
      categoryId,
      tags: tags || [],
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      post: result.post,
      message: 'Post created successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/community/posts:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/community/posts
 * Update a post (edit or toggle like)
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
    const { postId, action, content, title } = body;

    if (!postId || !action) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: postId, action' },
        { status: 400 }
      );
    }

    // Handle like toggle
    if (action === 'like') {
      const result = await communityEngine.toggleLike(
        'post',
        postId,
        user.id
      );
      return NextResponse.json({
        success: true,
        liked: result.liked,
        likeCount: result.likeCount,
      });
    }

    // Handle post edit
    if (action === 'edit') {
      // Verify ownership
      const { data: post } = await supabase
        .from('forum_posts')
        .select('author_id')
        .eq('id', postId)
        .single();

      if (!post || post.author_id !== user.id) {
        return NextResponse.json(
          { success: false, error: 'Not authorized to edit this post' },
          { status: 403 }
        );
      }

      const { error } = await supabase
        .from('forum_posts')
        .update({
          title,
          content,
          updated_at: new Date().toISOString(),
        })
        .eq('id', postId);

      if (error) {
        return NextResponse.json(
          { success: false, error: 'Failed to update post' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Post updated successfully',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in PATCH /api/community/posts:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/community/posts
 * Delete a post (soft delete)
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
    const postId = searchParams.get('postId');

    if (!postId) {
      return NextResponse.json(
        { success: false, error: 'Missing postId parameter' },
        { status: 400 }
      );
    }

    // Verify ownership or moderator status
    const { data: post } = await supabase
      .from('forum_posts')
      .select('author_id')
      .eq('id', postId)
      .single();

    if (!post || post.author_id !== user.id) {
      // Check if user is moderator (implement role check)
      return NextResponse.json(
        { success: false, error: 'Not authorized to delete this post' },
        { status: 403 }
      );
    }

    // Soft delete
    const { error } = await supabase
      .from('forum_posts')
      .update({
        is_deleted: true,
        deleted_at: new Date().toISOString(),
      })
      .eq('id', postId);

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Failed to delete post' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error) {
    console.error('Error in DELETE /api/community/posts:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
