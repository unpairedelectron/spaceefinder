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

// POST /api/upload - Upload image to Cloudinary
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string; // 'space', 'review', or 'avatar'
    const spaceId = formData.get('space_id') as string | null;
    const reviewId = formData.get('review_id') as string | null;
    const caption = formData.get('caption') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const cloudinary = await import('@/lib/cloudinary/config');
    const folder = `safe-space-finder/${type}s`;
    
    const uploadResult = await cloudinary.uploadImage(buffer, folder, {
      transformation: type === 'avatar' 
        ? [cloudinary.transformations.avatar]
        : type === 'space'
        ? [cloudinary.transformations.medium]
        : [cloudinary.transformations.medium],
    }) as any;

    const imageUrl = uploadResult.secure_url;

    const supabase = getSupabaseClient();

    // Save to appropriate table
    if (type === 'space' && spaceId) {
      await (supabase as any)
        .from('space_photos')
        .insert({
          space_id: spaceId,
          url: imageUrl,
          caption: caption || null,
          uploaded_by: (session.user as any).id,
        });

      // Award points
      await (supabase as any)
        .from('activity_log')
        .insert({
          user_id: (session.user as any).id,
          activity_type: 'photo_uploaded',
          space_id: spaceId,
          points_earned: 2,
        });
    } else if (type === 'review' && reviewId) {
      await (supabase as any)
        .from('review_photos')
        .insert({
          review_id: reviewId,
          url: imageUrl,
          caption: caption || null,
        });
    } else if (type === 'avatar') {
      // Update user profile
      await ((supabase as any)
        .from('user_profiles')
        .update({ avatar_url: imageUrl })
        .eq('id', (session.user as any).id));
    }

    return NextResponse.json({
      url: imageUrl,
      publicId: uploadResult.public_id,
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}
