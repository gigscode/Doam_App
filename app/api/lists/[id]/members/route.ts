import { NextResponse } from 'next/server'
import { assertTrustedOrigin, readJson, requireApiUser, withApi } from '@/lib/api'
import { addMemberByEmail } from '@/lib/data/lists'
import { shareListSchema } from '@/lib/validators'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id } = await params
    await requireApiUser()
    const { email } = await readJson(request, shareListSchema)
    const member = await addMemberByEmail(id, email)
    return NextResponse.json({ member }, { status: 201 })
  })
}
