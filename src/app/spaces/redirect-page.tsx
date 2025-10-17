'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * Spaces Landing Page - Redirects to Curated Spaces
 */
export default function SpacesPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to curated spaces page
    router.push('/spaces/curated');
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 text-lg">Loading Curated Safe Spaces...</p>
      </div>
    </div>
  );
}
