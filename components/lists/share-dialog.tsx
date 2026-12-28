'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { UserPlusIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ApiError, errorMessage } from '@/lib/client'
import { initials } from '@/lib/dates'
import { isImeEnter } from '@/lib/keyboard'
import type { ListDetail } from '@/lib/types'
import { emailSchema } from '@/lib/validators'

type ShareDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  list: ListDetail
  currentUserId: string
  onShare: (email: string) => Promise<void>
  onRemove: (userId: string) => Promise<void>
}

export function ShareDialog({
  open,
  onOpenChange,
  list,
  currentUserId,
  onShare,
  onRemove,
}: ShareDialogProps) {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [shareError, setShareError] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setEmail('')
      setEmailError(null)
      setShareError(null)
      setRemoveError(null)
    }
  }, [open])

  async function handleShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShareError(null)
    setRemoveError(null)

    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.')
      return
    }

    setEmailError(null)
    setSharing(true)
    try {
      await onShare(parsed.data)
      setEmail('')
    } catch (error) {
      if (error instanceof ApiError && error.field === 'email') {
        setEmailError(error.message)
      } else {
        setShareError(errorMessage(error))
      }
    } finally {
      setSharing(false)
    }
  }

  async function handleRemove(userId: string) {
    setRemoveError(null)
    setRemovingId(userId)
    try {
      await onRemove(userId)
    } catch (error) {
      setRemoveError(errorMessage(error))
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold tracking-[-0.02em]">
            Share this list
          </DialogTitle>
          <DialogDescription>
            Anyone you add can add, tick and edit items. Only you can rename, share or delete the
            list.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleShare} noValidate className="flex flex-col gap-3">
          <Field data-invalid={Boolean(emailError) || undefined}>
            <FieldLabel htmlFor="share-email">Add someone by email</FieldLabel>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <Input
                id="share-email"
                name="email"
                type="email"
                autoComplete="off"
                inputMode="email"
                placeholder="person@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onKeyDown={(event) => {
                  if (isImeEnter(event)) event.preventDefault()
                }}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'share-email-error' : undefined}
                className="h-11 flex-1 rounded-xl px-3 text-base md:text-base"
              />
              <Button
                type="submit"
                disabled={sharing}
                className="h-11 shrink-0 rounded-xl border-2 border-ink px-4 font-bold"
              >
                {sharing ? <Spinner data-icon="inline-start" /> : <UserPlusIcon data-icon="inline-start" />}
                {sharing ? 'Adding...' : 'Give access'}
              </Button>
            </div>
            <FieldError
              id="share-email-error"
              errors={emailError ? [{ message: emailError }] : undefined}
            />
          </Field>
          {shareError ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {shareError}
            </p>
          ) : null}
        </form>

        <div className="flex flex-col gap-2">
          <h3 className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
            People with access ({list.members.length})
          </h3>
          <ul className="flex flex-col divide-y divide-border rounded-xl border-2 border-border bg-card">
            {list.members.map((member) => (
              <li key={member.userId} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-primary text-xs font-bold text-ink"
                  >
                    {initials(member.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {member.name}
                      {member.userId === currentUserId ? ' (you)' : ''}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {member.role === 'owner' ? (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      Owner
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${member.name} from this list`}
                      disabled={removingId === member.userId}
                      onClick={() => void handleRemove(member.userId)}
                      className="size-9 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      {removingId === member.userId ? <Spinner /> : <XIcon />}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {removeError ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {removeError}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
