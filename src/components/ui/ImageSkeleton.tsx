/**
 * ImageSkeleton - Loading placeholder for images
 * Provides a smooth loading experience with animation
 */

interface ImageSkeletonProps {
  className?: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide';
}

export function ImageSkeleton({ className = '', aspectRatio = 'video' }: ImageSkeletonProps) {
  const aspectClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    wide: 'aspect-[21/9]',
  }[aspectRatio];

  return (
    <div className={`${aspectClass} ${className} relative overflow-hidden bg-gray-200`}>
      <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-shimmer" />
    </div>
  );
}
