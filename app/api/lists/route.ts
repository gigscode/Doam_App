import { NextResponse } from 'next/server'
import { assertTrustedOrigin, readJson, requireApiUser, withApi } from '@/lib/api'
import { createList, getListsForUser } from '@/lib/data/lists'
import { createListSchema } from '@/lib/validators'

export async function GET(request: Request) {
  return withApi(request, async () => {
    await requireApiUser()
    return NextResponse.json({ lists: await getListsForUser() })
  })
}

export async function POST(request: Request) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    await requireApiUser()
    const { name } = await readJson(request, createListSchema)
    const list = await createList(name)
    return NextResponse.json({ list }, { status: 201 })
  })
}
