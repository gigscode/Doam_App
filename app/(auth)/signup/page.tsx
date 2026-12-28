import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/signup-form'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a free Do Am account and start with one thing.',
}

export default function SignupPage() {
  return <SignupForm configured={isSupabaseConfigured()} />
}
