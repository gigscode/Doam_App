import { NextResponse } from 'next/server'
import type { z } from 'zod'
import { AppError } from '@/lib/errors'
import { getBaseUrl, getTrustedOrigins } from '@/lib/origins'
import { getSessionUser, type SessionUser } from '@/lib/session'
import { SupabaseNotConfiguredError } from '@/lib/supabase/config'

const MAX_BODY_BYTES = 20_000

export function jsonError(status: number, error: string, field?: string) {
  return NextResponse.json(field ? { error, field } : { error }, { status })
}

export function handleApiError(error: unknown) {
  if (error instanceof AppError) return jsonError(error.status, error.message, error.field)
  if (error instanceof SupabaseNotConfiguredError) {
    console.error('[do-am] Supabase is not configured', error.message)
    return jsonError(503, error.message)
  }
  console.error('[do-am] Unhandled API error', error)
  return jsonError(500, 'Something went wrong on our side. Try again.')
}

export async function withApi(request: Request, handler: () => Response | Promise<Response>) {
  try {
    return await handler()
  } catch (error) {
    return handleApiError(error)
  }
}

/** Rejects cross-origin state changes, including when the dev cookie is SameSite=None. */
export function assertTrustedOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return

  const allowed = new Set(getTrustedOrigins())
  allowed.add(getBaseUrl())
  try {
    allowed.add(new URL(request.url).origin)
  } catch {
    // request.url is not parseable; the configured origins still apply.
  }

  if (!allowed.has(origin)) {
    throw new AppError(403, 'That request did not come from Do Am. Refresh the page and try again.')
  }
}

export async function requireApiUser(): Promise<SessionUser> {
  const current = await getSessionUser()
  if (!current) throw new AppError(401, 'Log in to continue.')
  return current
}

export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new AppError(415, 'Send this request as JSON.')
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new AppError(413, 'That request is too large.')
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    throw new AppError(400, 'That request body is not valid JSON.')
  }

  const result = schema.safeParse(raw)
  if (!result.success) {
    const issue = result.error.issues[0]
    const field = typeof issue?.path[0] === 'string' ? (issue.path[0] as string) : undefined
    throw new AppError(400, issue?.message ?? 'Check the details and try again.', field)
  }

  return result.data
}

export function noContent() {
  return new NextResponse(null, { status: 204 })
}
