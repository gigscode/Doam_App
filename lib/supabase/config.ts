export type SupabaseEnv = { url: string; anonKey: string }
export type SupabaseAdminEnv = { url: string; serviceRoleKey: string }

export const SUPABASE_SETUP_MESSAGE =
  'Supabase is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then run supabase/schema.sql in your Supabase project.'

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!url || !anonKey) return null
  return { url, anonKey }
}

export function getSupabaseAdminEnv(): SupabaseAdminEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !serviceRoleKey) return null
  return { url, serviceRoleKey }
}

export function isSupabaseConfigured() {
  return getSupabaseEnv() !== null
}

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super(SUPABASE_SETUP_MESSAGE)
    this.name = 'SupabaseNotConfiguredError'
  }
}