'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { KeyRoundIcon, TriangleAlertIcon } from 'lucide-react'
import { describePasswordUpdateError } from '@/components/auth/auth-errors'
import { PasswordInput } from '@/components/auth/password-input'
import { SupabaseNotice } from '@/components/auth/supabase-notice'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { MIN_PASSWORD_LENGTH, passwordSchema } from '@/lib/validators'

type FieldErrors = { password?: string; confirm?: string }

type ResetPasswordFormProps = {
  configured: boolean
  hasSession: boolean
}

export function ResetPasswordForm({ configured, hasSession }: ResetPasswordFormProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  if (!hasSession) {
    return (
      <div className="flex flex-col gap-7">
        <header className="flex flex-col gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-primary text-ink">
            <TriangleAlertIcon className="size-6" />
          </span>
          <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
            This link no complete.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            The reset link is missing or it don expire. Request a fresh one and try again.
          </p>
        </header>
        {!configured ? <SupabaseNotice /> : null}
        <Link
          href="/forgot-password"
          className={cn(
            buttonVariants({ size: 'lg' }),
            'h-12 w-full rounded-xl border-2 border-ink text-base font-bold',
          )}
        >
          Request a new link
        </Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="flex flex-col gap-7">
        <header className="flex flex-col gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-primary text-ink">
            <KeyRoundIcon className="size-6" />
          </span>
          <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
            Password don change.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Log in with your new password to continue. Every other device has been signed out.
          </p>
        </header>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ size: 'lg' }),
            'poster-shadow-sm h-12 w-full rounded-xl border-2 border-ink text-base font-bold',
          )}
        >
          Log in
        </Link>
      </div>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const nextErrors: FieldErrors = {}
    const parsed = passwordSchema.safeParse(password)
    if (!parsed.success) {
      nextErrors.password = parsed.error.issues[0]?.message ?? 'Choose a stronger password.'
    }
    if (confirm !== password) {
      nextErrors.confirm = 'The two passwords do not match.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setPending(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password: parsed.data })

      if (error) {
        const code = (error.code ?? '').toLowerCase()
        if (code === 'weak_password' || code === 'same_password') {
          setErrors({ password: describePasswordUpdateError(error) })
        } else {
          setFormError(describePasswordUpdateError(error))
        }
        return
      }

      try {
        await supabase.auth.signOut({ scope: 'global' })
      } catch {
        // The password is already saved; signing out is only housekeeping.
      }
      setDone(true)
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
          New password
        </p>
        <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          Set a new password.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Choose something you go remember. The link works once, and every other device gets signed
          out after this.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError ? (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-xl border-2 border-destructive bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          >
            <span>{formError}</span>
            <Link
              href="/forgot-password"
              className="w-fit underline decoration-destructive decoration-2 underline-offset-4"
            >
              Request a new link
            </Link>
          </div>
        ) : null}

        <FieldGroup className="gap-4">
          <Field data-invalid={Boolean(errors.password) || undefined}>
            <FieldLabel htmlFor="new-password">New password</FieldLabel>
            <PasswordInput
              id="new-password"
              name="new-password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'reset-password-error' : 'reset-password-hint'
              }
            />
            <FieldDescription id="reset-password-hint">
              Use at least {MIN_PASSWORD_LENGTH} characters.
            </FieldDescription>
            <FieldError
              id="reset-password-error"
              errors={errors.password ? [{ message: errors.password }] : undefined}
            />
          </Field>

          <Field data-invalid={Boolean(errors.confirm) || undefined}>
            <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
            <PasswordInput
              id="confirm-password"
              name="confirm-password"
              autoComplete="new-password"
              placeholder="Type it again"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              aria-invalid={Boolean(errors.confirm)}
              aria-describedby={errors.confirm ? 'reset-confirm-error' : undefined}
            />
            <FieldError
              id="reset-confirm-error"
              errors={errors.confirm ? [{ message: errors.confirm }] : undefined}
            />
          </Field>
        </FieldGroup>

        <Button
          type="submit"
          size="lg"
          disabled={pending || !configured}
          className="poster-shadow-sm h-12 w-full rounded-xl border-2 border-ink text-base font-bold active:translate-y-0.5 active:shadow-none"
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {pending ? 'Saving password...' : 'Save new password'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        <Link
          href="/login"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Back to login
        </Link>
      </p>
    </div>
  )
}
