import { NextResponse } from 'next/server'
import { assertTrustedOrigin, readJson, requireApiUser, withApi } from '@/lib/api'
import { reorderItems } from '@/lib/data/lists'
import { reorderItemsSchema } from '@/lib/validators'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    const { itemIds } = await readJson(request, reorderItemsSchema)
    await reorderItems(id, itemIds)
    return NextResponse.json({ ok: true })
  })
}
