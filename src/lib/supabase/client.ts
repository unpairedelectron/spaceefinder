import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

const enableMockMode = process.env.NEXT_PUBLIC_ENABLE_MOCK_MODE === 'true'
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const missingPublicVars = [
  ['NEXT_PUBLIC_SUPABASE_URL', supabaseUrl],
  ['NEXT_PUBLIC_SUPABASE_ANON_KEY', supabaseAnonKey]
].filter(([, value]) => !value)

const missingAdminVars = [
  ['NEXT_PUBLIC_SUPABASE_URL', supabaseUrl],
  ['SUPABASE_SERVICE_ROLE_KEY', supabaseServiceRoleKey]
].filter(([, value]) => !value)

export function createMockSupabaseClient(context: string): SupabaseClient<Database> {
  const missingVars = context === 'admin' ? missingAdminVars : missingPublicVars
  const names = missingVars.map(([name]) => name).join(', ')
  const reason = names.length
    ? `missing environment variables (${names})`
    : 'NEXT_PUBLIC_ENABLE_MOCK_MODE is enabled'
  const message = `Supabase client "${context}" is running in mock mode because ${reason}. ` +
    'Update your .env.local with valid Supabase credentials to enable real data access.'

  if (process.env.NODE_ENV !== 'production') {
    console.warn(`[Supabase Mock:${context}] ${message}`)
  }

  const createMethodProxy = (): any =>
    new Proxy(() => {
      throw new Error(message)
    }, {
      get: () => createMethodProxy(),
      apply: () => {
        throw new Error(message)
      }
    })

  return new Proxy({}, {
    get: () => createMethodProxy()
  }) as SupabaseClient<Database>
}

const shouldUseMockPublic = enableMockMode || missingPublicVars.length > 0
const shouldUseMockAdmin = enableMockMode || missingAdminVars.length > 0

if (missingPublicVars.length > 0 && !enableMockMode && process.env.NODE_ENV !== 'production') {
  const names = missingPublicVars.map(([name]) => name).join(', ')
  console.warn(
    `[Supabase] Missing environment variables (${names}). ` +
    'Set them in .env.local or enable NEXT_PUBLIC_ENABLE_MOCK_MODE for development.'
  )
}

if (missingAdminVars.length > 0 && !enableMockMode && process.env.NODE_ENV !== 'production') {
  const names = missingAdminVars.map(([name]) => name).join(', ')
  console.warn(
    `[Supabase] Missing admin environment variables (${names}). ` +
    'Service-level features will be disabled until these are configured.'
  )
}

// Create a single supabase client for interacting with your database
export const supabase = shouldUseMockPublic
  ? createMockSupabaseClient('public')
  : createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      },
      global: {
        headers: {
          'x-client-info': 'mental-health-platform'
        }
      }
    })

// Server-side client with service role (admin) access
export const supabaseAdmin = shouldUseMockAdmin
  ? createMockSupabaseClient('admin')
  : createClient<Database>(
      supabaseUrl!,
      supabaseServiceRoleKey!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

export const isSupabaseMocked = {
  public: shouldUseMockPublic,
  admin: shouldUseMockAdmin
}
