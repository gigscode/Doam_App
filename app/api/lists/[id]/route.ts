import { NextResponse } from 'next/server'
import { assertTrustedOrigin, noContent, readJson, requireApiUser, withApi } from '@/lib/api'
import { deleteList, getListDetail, renameList } from '@/lib/data/lists'
import { AppError } from '@/lib/errors'
import { renameListSchema } from '@/lib/validators'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    const { id } = await params
    await requireApiUser()
    const list = await getListDetail(id)
    if (!list) throw new AppError(404, 'We could not find that list.')
    return NextResponse.json({ list })
  })
}

export async function PATCH(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    const { name } = await readJson(request, renameListSchema)
    await renameList(id, name)
    return NextResponse.json({ ok: true, name })
  })
}

export async function DELETE(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    await deleteList(id)
    return noContent()
  })
}
