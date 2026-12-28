import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

export type SessionUser = { id: string; name: string; email: string }

type SupabaseUserLike = {
  id: string
  email?: string | null
  user_metadata?: Record<string, unknown>
}

function toSessionUser(user: SupabaseUserLike | null | undefined): SessionUser | null {
  if (!user) return null
  const email = user.email ?? ''
  const metaName = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : ''
  const name = metaName || (email ? email.split('@')[0] : 'You')
  return { id: user.id, name, email }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) return null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.getUser()
    if (error) return null
    return toSessionUser(data.user)
  } catch (error) {
    console.error('[do-am] Could not read the session', error)
    return null
  }
}

export async function requireUser() {
  const current = await getSessionUser()
  if (!current) redirect('/login')
  return current
}
