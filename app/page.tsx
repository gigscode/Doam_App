import { redirect } from 'next/navigation'
import { LandingPage } from '@/components/landing/landing-page'
import { getSessionUser } from '@/lib/session'

export default async function HomePage() {
  const user = await getSessionUser()
  if (user) redirect('/app')
  return <LandingPage />
}
