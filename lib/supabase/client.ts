import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseEnv, SupabaseNotConfiguredError } from './config'

type BrowserSupabaseClient = ReturnType<typeof createBrowserClient>

let browserClient: BrowserSupabaseClient | null = null

export function createClient(): BrowserSupabaseClient {
  const env = getSupabaseEnv()
  if (!env) throw new SupabaseNotConfiguredError()

  if (!browserClient) {
    browserClient = createBrowserClient(env.url, env.anonKey, {
      cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    })
  }

  return browserClient
}
