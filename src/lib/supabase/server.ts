import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database.types'
import { createMockSupabaseClient } from './client'

export async function createClient() {
  const cookieStore = await cookies()

  const enableMockMode = process.env.NEXT_PUBLIC_ENABLE_MOCK_MODE === 'true'
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const missingVars = [
    ['NEXT_PUBLIC_SUPABASE_URL', supabaseUrl],
    ['NEXT_PUBLIC_SUPABASE_ANON_KEY', supabaseKey]
  ].filter(([, value]) => !value)

  const shouldUseMock = enableMockMode || missingVars.length > 0

  if (missingVars.length > 0 && !enableMockMode && process.env.NODE_ENV !== 'production') {
    const names = missingVars.map(([name]) => name).join(', ')
    console.warn(
      `[Supabase] Missing environment variables (${names}) for server client. ` +
      'Requests will use a mock Supabase client until the values are provided.'
    )
  }

  if (shouldUseMock) {
    return createMockSupabaseClient('server')
  }

  return createServerClient<Database>(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch {
            // The `delete` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}
