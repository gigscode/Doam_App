import type { Metadata } from 'next'
import { Dashboard } from '@/components/lists/dashboard'
import { requireUser } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Your lists',
}

export default async function AppHomePage() {
  const user = await requireUser()
  return <Dashboard user={user} />
}
