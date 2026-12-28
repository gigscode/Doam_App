import { assertTrustedOrigin, noContent, requireApiUser, withApi } from '@/lib/api'
import { removeMember } from '@/lib/data/lists'

type RouteContext = { params: Promise<{ id: string; userId: string }> }

export async function DELETE(request: Request, { params }: RouteContext) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const { id, userId } = await params
    await requireApiUser()
    await removeMember(id, userId)
    return noContent()
  })
}
