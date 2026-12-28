import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { getSessionUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (user) redirect('/app')
  return <AuthShell>{children}</AuthShell>
}
