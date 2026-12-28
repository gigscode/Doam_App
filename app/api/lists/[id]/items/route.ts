import { NextResponse } from 'next/server'
import { assertTrustedOrigin, readJson, requireApiUser, withApi } from '@/lib/api'
import { addItem } from '@/lib/data/lists'
import { createItemSchema } from '@/lib/validators'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    const input = await readJson(request, createItemSchema)
    const item = await addItem(id, { text: input.text, dueDate: input.dueDate ?? null, dueTime: input.dueTime ?? null })
    return NextResponse.json({ item }, { status: 201 })
  })
}
