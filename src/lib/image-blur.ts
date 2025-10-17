/**
 * Utility for generating blur placeholder data URLs for images
 * This provides a better loading experience while images load
 */

/**
 * Generates a simple gray blur data URL for use as a placeholder
 * This is a lightweight solution that doesn't require server-side processing
 */
export function getBlurDataURL(width: number = 8, height: number = 8): string {
  // Create a simple gray gradient as base64
  const canvas = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgb(229,231,235);stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgb(209,213,219);stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#g)" />
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${Buffer.from(canvas).toString('base64')}`;
}

/**
 * Color-specific blur data URLs for different contexts
 */
export const blurDataURLs = {
  // Default gray for general images
  default: getBlurDataURL(),
  
  // Blue tint for brand/primary images
  primary: `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="8" height="8" xmlns="http://www.w3.org/2000/svg">
      <rect width="8" height="8" fill="rgb(219, 234, 254)" />
    </svg>
  `).toString('base64')}`,
  
  // Warm tint for space/location images
  space: `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="8" height="8" xmlns="http://www.w3.org/2000/svg">
      <rect width="8" height="8" fill="rgb(254, 243, 199)" />
    </svg>
  `).toString('base64')}`,
  
  // Green tint for accessibility/safe spaces
  accessible: `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="8" height="8" xmlns="http://www.w3.org/2000/svg">
      <rect width="8" height="8" fill="rgb(220, 252, 231)" />
    </svg>
  `).toString('base64')}`,
};

/**
 * Image loading skeleton component props
 */
export interface ImageSkeletonProps {
  className?: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide';
}

/**
 * Get aspect ratio classes for skeleton
 */
export function getSkeletonAspectRatio(aspectRatio: ImageSkeletonProps['aspectRatio'] = 'video'): string {
  switch (aspectRatio) {
    case 'square':
      return 'aspect-square';
    case 'video':
      return 'aspect-video';
    case 'portrait':
      return 'aspect-[3/4]';
    case 'wide':
      return 'aspect-[21/9]';
    default:
      return 'aspect-video';
  }
}
