'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useSWRConfig } from 'swr'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ApiError, apiFetch, errorMessage } from '@/lib/client'
import { isImeEnter } from '@/lib/keyboard'
import type { ListSummary } from '@/lib/types'
import { listNameSchema } from '@/lib/validators'

type CreateListDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateListDialog({ open, onOpenChange }: CreateListDialogProps) {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const [name, setName] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setName('')
      setFieldError(null)
    }
    onOpenChange(nextOpen)
  }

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
      handleOpenChange(false)
      router.push(`/app/lists/${list.id}`)
    } catch (error) {
      if (error instanceof ApiError && error.field === 'name') {
        setFieldError(error.message)
      } else {
        setFieldError(errorMessage(error))
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold tracking-[-0.02em]">
            New list
          </DialogTitle>
          <DialogDescription>
            Give am a name. One list for one part of your life: today, shop, work, the trip.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Field data-invalid={Boolean(fieldError) || undefined}>
            <FieldLabel htmlFor="new-list-name">List name</FieldLabel>
            <Input
              id="new-list-name"
              name="name"
              autoComplete="off"
              placeholder="e.g. Today, Shop, Work"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (isImeEnter(event)) event.preventDefault()
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'new-list-name-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
              autoFocus
            />
            <FieldError
              id="new-list-name-error"
              errors={fieldError ? [{ message: fieldError }] : undefined}
            />
          </Field>

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" className="h-10 rounded-xl" />}
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              disabled={pending}
              className="h-10 rounded-xl border-2 border-ink px-4 font-bold"
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {pending ? 'Creating...' : 'Create list'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
