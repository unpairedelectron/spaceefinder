import { NextAuthOptions, User } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import EmailProvider from 'next-auth/providers/email';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database-types';

// Server-side Supabase client for auth
function getSupabaseAdmin() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    // Email provider requires an adapter or proper SMTP configuration
    // Uncomment when email server is configured
    // EmailProvider({
    //   server: {
    //     host: process.env.EMAIL_SERVER_HOST!,
    //     port: Number(process.env.EMAIL_SERVER_PORT!),
    //     auth: {
    //       user: process.env.EMAIL_SERVER_USER!,
    //       pass: process.env.EMAIL_SERVER_PASSWORD!,
    //     },
    //   },
    //   from: process.env.EMAIL_FROM!,
    // }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    verifyRequest: '/auth/verify-request',
  },

  callbacks: {
    async signIn({ user }) {
      // Create user profile in our database if it doesn't exist
      if (user.id) {
        const supabase = getSupabaseAdmin();
        
        // Check if user profile exists
        const { data: existingProfile } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('id', user.id)
          .single();

        if (!existingProfile) {
          // Create new user profile
          await supabase
            .from('user_profiles')
            .insert({
              id: user.id,
              display_name: user.name || user.email?.split('@')[0] || 'User',
              avatar_url: user.image || null,
              email_verified: !!user.email,
            } as any);
        }
      }
      return true;
    },

    async jwt({ token, user }) {
      // Add user ID to token
      if (user) {
        token.uid = user.id;
      }
      return token;
    },

    async session({ session, token }) {
      // Add user ID to session
      if (token && session.user) {
        (session.user as any).id = token.uid as string;
      }
      return session;
    },
  },

  events: {
    async createUser({ user }) {
      // Log user creation activity
      const supabase = getSupabaseAdmin();
      
      await supabase
        .from('activity_log')
        .insert({
          user_id: user.id,
          activity_type: 'user_created',
          points_earned: 0,
        } as any);
    },
  },

  debug: process.env.NODE_ENV === 'development',
};
