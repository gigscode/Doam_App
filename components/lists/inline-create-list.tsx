'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRightIcon } from 'lucide-react'
import { useSWRConfig } from 'swr'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ApiError, apiFetch, errorMessage } from '@/lib/client'
import { isImeEnter } from '@/lib/keyboard'
import type { ListSummary } from '@/lib/types'
import { listNameSchema } from '@/lib/validators'

export function InlineCreateList() {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const [name, setName] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = listNameSchema.safeParse(name)
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Give your list a name.')
      return
    }

    setFieldError(null)
    setPending(true)

    try {
      const { list } = await apiFetch<{ list: ListSummary }>('/api/lists', {
        method: 'POST',
        json: { name: parsed.data },
      })
      await mutate('/api/lists')
      router.push(`/app/lists/${list.id}`)
    } catch (error) {
      setFieldError(error instanceof ApiError && error.field === 'name' ? error.message : errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <Field data-invalid={Boolean(fieldError) || undefined}>
        <FieldLabel htmlFor="first-list-name" className="text-sm font-semibold">
          Name your first list
        </FieldLabel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Input
            id="first-list-name"
            name="name"
            autoComplete="off"
            placeholder="e.g. Today, Shop, Work"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (isImeEnter(event)) event.preventDefault()
            }}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? 'first-list-name-error' : undefined}
            className="h-12 flex-1 rounded-xl border-2 px-3.5 text-base md:text-base"
            autoFocus
          />
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="poster-shadow-sm h-12 shrink-0 rounded-xl border-2 border-ink px-5 text-base font-bold active:translate-y-0.5 active:shadow-none"
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {pending ? 'Creating...' : 'Create list'}
            {!pending ? <ArrowRightIcon data-icon="inline-end" /> : null}
          </Button>
        </div>
        <FieldError
          id="first-list-name-error"
          errors={fieldError ? [{ message: fieldError }] : undefined}
        />
      </Field>
    </form>
  )
}
