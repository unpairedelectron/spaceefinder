import { redirect } from 'next/navigation';

/**
 * Redirect /nearby to unified search page
 * 
 * The "Nearby" functionality has been merged into the main Search tab
 * for a unified, location-aware search experience.
 * 
 * Users visiting /nearby will be automatically redirected to /search
 * where they'll get the same location-based results plus enhanced
 * search capabilities.
 */
export default function NearbyRedirect() {
  redirect('/search?location=nearby');
}
