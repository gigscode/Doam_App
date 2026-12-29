import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Set a new password',
  description: 'Choose a new password for your Do Am account.',
}

// hasSession is now determined client-side via onAuthStateChange PASSWORD_RECOVERY event.
// We always render the form and let the client detect the recovery session.
export default function ResetPasswordPage() {
  return <ResetPasswordForm configured={isSupabaseConfigured()} hasSession={null} />
}
