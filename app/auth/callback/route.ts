import { NextResponse, type NextRequest } from 'next/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

function safeNextPath(value: string | null) {
  if (!value) return null
  if (!value.startsWith('/') || value.startsWith('//')) return null
  return value
}

/** Password recovery links land here with a recovery session, which routes to the reset form. */
function isRecoverySession(accessToken: string | undefined) {
  if (!accessToken) return false
  try {
    const payload = JSON.parse(
      Buffer.from(accessToken.split('.')[1] ?? '', 'base64url').toString('utf8'),
    ) as { amr?: Array<{ method?: string }> }
    return Array.isArray(payload.amr) && payload.amr.some((entry) => entry.method === 'recovery')
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(`${origin}/login?error=link`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=link`)
  }

  const recovery = isRecoverySession(data.session?.access_token)
  const next = recovery
    ? '/reset-password'
    : (safeNextPath(searchParams.get('next')) ?? '/app')

  return NextResponse.redirect(`${origin}${next}`)
}
