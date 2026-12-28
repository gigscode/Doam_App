'use client'

import { useEffect, useState, type FormEvent } from 'react'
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
import { ApiError, errorMessage } from '@/lib/client'
import { isImeEnter } from '@/lib/keyboard'
import { listNameSchema } from '@/lib/validators'

type RenameListDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentName: string
  onRename: (name: string) => Promise<void>
}

export function RenameListDialog({
  open,
  onOpenChange,
  currentName,
  onRename,
}: RenameListDialogProps) {
  const [name, setName] = useState(currentName)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (open) {
      setName(currentName)
      setFieldError(null)
    }
  }, [open, currentName])

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setFieldError(null)
    onOpenChange(nextOpen)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = listNameSchema.safeParse(name)
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Give your list a name.')
      return
    }
    if (parsed.data === currentName) {
      handleOpenChange(false)
      return
    }

    setFieldError(null)
    setPending(true)
    try {
      await onRename(parsed.data)
      handleOpenChange(false)
    } catch (error) {
      setFieldError(error instanceof ApiError && error.field === 'name' ? error.message : errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold tracking-[-0.02em]">
            Rename list
          </DialogTitle>
          <DialogDescription>Give this list a name that still makes sense next week.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Field data-invalid={Boolean(fieldError) || undefined}>
            <FieldLabel htmlFor="rename-list-name">List name</FieldLabel>
            <Input
              id="rename-list-name"
              name="name"
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (isImeEnter(event)) event.preventDefault()
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'rename-list-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
              autoFocus
            />
            <FieldError
              id="rename-list-error"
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
              {pending ? 'Saving...' : 'Save name'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
