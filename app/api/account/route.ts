import { NextResponse } from 'next/server'
import { assertTrustedOrigin, requireApiUser, withApi } from '@/lib/api'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { AppError } from '@/lib/errors'

/**
 * DELETE /api/account
 * Permanently deletes the signed-in user and all their data.
 * The cascade on profiles → todo_list → todo_item handles data cleanup.
 */
export async function DELETE(request: Request) {
  return withApi(request, async () => {
    assertTrustedOrigin(request)
    const user = await requireApiUser()

    const admin = createAdminClient()
    const { error } = await admin.auth.admin.deleteUser(user.id)

    if (error) {
      console.error('[do-am] Failed to delete account', error)
      throw new AppError(500, 'We could not delete your account right now. Try again.')
    }

    // Sign the user out of their current session so the cookie is cleared.
    const supabase = await createClient()
    await supabase.auth.signOut()

    return new NextResponse(null, { status: 204 })
  })
}
