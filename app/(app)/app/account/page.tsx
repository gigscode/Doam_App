import type { Metadata } from 'next'
import { AccountSettings } from '@/components/app/account-settings'
import { requireUser } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Account settings',
}

export default async function AccountPage() {
  const user = await requireUser()
  return <AccountSettings user={user} />
}
