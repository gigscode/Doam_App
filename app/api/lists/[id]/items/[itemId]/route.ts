import { NextResponse } from 'next/server'
import { assertTrustedOrigin, noContent, readJson, requireApiUser, withApi } from '@/lib/api'
import { deleteItem, updateItem } from '@/lib/data/lists'
import { updateItemSchema } from '@/lib/validators'

type RouteContext = { params: Promise<{ id: string; itemId: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id, itemId } = await params
    await requireApiUser()
    const patch = await readJson(request, updateItemSchema)
    const item = await updateItem(id, itemId, patch)
    return NextResponse.json({ item })
  })
}

export async function DELETE(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id, itemId } = await params
    await requireApiUser()
    await deleteItem(id, itemId)
    return noContent()
  })
}
