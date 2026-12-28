import { NextResponse } from 'next/server'
import { assertTrustedOrigin, requireApiUser, withApi } from '@/lib/api'
import { clearCompleted } from '@/lib/data/lists'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    const deleted = await clearCompleted(id)
    return NextResponse.json({ deleted })
  })
}
