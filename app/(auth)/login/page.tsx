import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your Do Am lists and continue where you stopped.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const params = await searchParams
  return <LoginForm configured={isSupabaseConfigured()} linkError={params.error === 'link'} />
}
