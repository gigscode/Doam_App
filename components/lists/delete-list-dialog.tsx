'use client'

import { useEffect, useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Spinner } from '@/components/ui/spinner'
import { errorMessage } from '@/lib/client'

type DeleteListDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  listName: string
  onDelete: () => Promise<void>
}

export function DeleteListDialog({
  open,
  onOpenChange,
  listName,
  onDelete,
}: DeleteListDialogProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) setError(null)
  }, [open])

  async function handleDelete() {
    setPending(true)
    setError(null)
    try {
      await onDelete()
      onOpenChange(false)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl font-bold tracking-[-0.02em]">
            Delete this list?
          </AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{listName}&rdquo; and every item inside go go with am. You no go fit bring am
            back.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep list</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            onClick={handleDelete}
            disabled={pending}
            className="h-9 rounded-lg border-2 border-destructive bg-destructive px-3 font-semibold text-destructive-foreground hover:bg-destructive/90"
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {pending ? 'Deleting...' : 'Delete list'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
