import { createClient } from '@supabase/supabase-js'
import { getSupabaseAdminEnv } from './config'
import { AppError } from '@/lib/errors'

/**
 * Returns a Supabase client that uses the service role key.
 * Only use this server-side. Never expose the service role key to the browser.
 */
export function createAdminClient() {
  const env = getSupabaseAdminEnv()
  if (!env) {
    throw new AppError(
      503,
      'Account deletion is not configured. Add SUPABASE_SERVICE_ROLE_KEY to your environment variables.',
    )
  }
  return createClient(env.url, env.serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
