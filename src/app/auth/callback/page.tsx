'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Exchange code for session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback error:', error);
          router.push('/auth/signin?error=callback_failed');
          return;
        }

        if (session) {
          // Check if profile exists, create if not
          const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('id')
            .eq('id', session.user.id)
            .single();

          if (profileError || !profile) {
            // Create profile for OAuth users
            const displayName = session.user.user_metadata?.full_name || 
                               session.user.user_metadata?.name || 
                               session.user.email?.split('@')[0] || 
                               'User';

            await (supabase as any)
              .from('user_profiles')
              .upsert({
                id: session.user.id,
                display_name: displayName,
                avatar_url: session.user.user_metadata?.avatar_url,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
          }

          // Redirect to home or intended destination
          const redirectTo = localStorage.getItem('auth_redirect') || '/';
          localStorage.removeItem('auth_redirect');
          router.push(redirectTo);
        } else {
          router.push('/auth/signin');
        }
      } catch (error) {
        console.error('Unexpected error in auth callback:', error);
        router.push('/auth/signin?error=unexpected');
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900">Completing sign in...</h2>
        <p className="text-gray-900 mt-2 font-medium">Please wait while we verify your account.</p>
      </div>
    </div>
  );
}
