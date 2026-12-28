import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getSupabaseEnv, SupabaseNotConfiguredError } from './config'

/**
 * Creates a Supabase client bound to the current request's cookies.
 * Create one per request instead of caching it in a module variable.
 */
export async function createClient() {
  const env = getSupabaseEnv()
  if (!env) throw new SupabaseNotConfiguredError()

  const cookieStore = await cookies()

  return createServerClient(env.url, env.anonKey, {
    // Secure cookies in production; not in dev, so localhost still works.
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // setAll was called from a Server Component. Safe to ignore because proxy.ts
          // refreshes the session cookies on every request.
        }
      },
    },
  })
}
