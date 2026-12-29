import { AuthShell } from '@/components/auth/auth-shell'

export const dynamic = 'force-dynamic'

// This layout intentionally does NOT redirect logged-in users.
// The reset-password page needs an active recovery session to work,
// so we let the page itself handle the session check on the client.
export default function ResetLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell>{children}</AuthShell>
}
