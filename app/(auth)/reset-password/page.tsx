import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { getSessionUser } from '@/lib/session'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Set a new password',
  description: 'Choose a new password for your Do Am account.',
}

export default async function ResetPasswordPage() {
  const user = await getSessionUser()
  return (
    <ResetPasswordForm configured={isSupabaseConfigured()} hasSession={Boolean(user)} />
  )
}
