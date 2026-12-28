import { AppShell } from '@/components/app/app-shell'
import { getListsForUser } from '@/lib/data/lists'
import { requireUser } from '@/lib/session'

// Protected pages depend on the signed-in session, so never prerender them.
export const dynamic = 'force-dynamic'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const initialLists = await getListsForUser()

  return (
    <AppShell user={user} initialLists={initialLists}>
      {children}
    </AppShell>
  )
}
