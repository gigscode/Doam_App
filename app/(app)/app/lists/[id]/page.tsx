import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ListView } from '@/components/lists/list-view'
import { getListDetail } from '@/lib/data/lists'
import { requireUser } from '@/lib/session'

export const metadata: Metadata = {
  title: 'List',
}

export default async function ListPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireUser()
  const list = await getListDetail(id)

  if (!list) notFound()

  return <ListView initialList={list} currentUser={user} />
}
