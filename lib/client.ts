export class ApiError extends Error {
  status: number
  field?: string

  constructor(message: string, status: number, field?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.field = field
  }
}

type ApiFetchOptions = Omit<RequestInit, 'body'> & { json?: unknown }

export async function apiFetch<T>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const { json, headers, ...init } = options
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : undefined,
  })

  if (response.status === 204) return undefined as T

  let data: unknown = null
  try {
    data = await response.json()
  } catch {
    // Empty or non-JSON response bodies fall through to the status check.
  }

  if (!response.ok) {
    const payload = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
    const message =
      typeof payload.error === 'string' ? payload.error : 'Something went wrong. Try again.'
    const field = typeof payload.field === 'string' ? payload.field : undefined
    throw new ApiError(message, response.status, field)
  }

  return data as T
}

export function fetcher<T>(url: string) {
  return apiFetch<T>(url)
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Try again.'
}
