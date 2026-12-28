'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { MailCheckIcon } from 'lucide-react'
import { describePasswordResetRequestError } from '@/components/auth/auth-errors'
import { SupabaseNotice } from '@/components/auth/supabase-notice'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { createClient } from '@/lib/supabase/client'
import { emailSchema } from '@/lib/validators'

function authCallbackUrl() {
  return (
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
  )
}

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!configured) {
      setFormError('Supabase no connect yet. Add the Supabase env vars, then request a reset link.')
      return
    }

    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.')
      return
    }

    setFieldError(null)
    setPending(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: authCallbackUrl(),
      })

      if (error) {
        setFormError(describePasswordResetRequestError(error))
        return
      }

      setSentTo(parsed.data)
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-7">
        <header className="flex flex-col gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-primary text-ink">
            <MailCheckIcon className="size-6" />
          </span>
          <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
            Check your email.
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            If <span className="font-semibold text-foreground">{sentTo}</span> has a Do Am account,
            a reset link is on the way. Open it to set a new password. Check spam if you no see am.
          </p>
        </header>

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl"
            onClick={() => setSentTo(null)}
          >
            Send again
          </Button>
          <Link
            href="/login"
            className="w-fit self-center rounded-md text-sm font-medium underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Back to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
          Password reset
        </p>
        <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          You forget password?
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Put your email. If say an account dey, a reset link go land there and expire after one
          hour.
        </p>
      </header>

      {!configured ? <SupabaseNotice /> : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border-2 border-destructive bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive"
          >
            {formError}
          </div>
        ) : null}

        <FieldGroup>
          <Field data-invalid={Boolean(fieldError) || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? 'forgot-email-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            <FieldError
              id="forgot-email-error"
              errors={fieldError ? [{ message: fieldError }] : undefined}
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
          {pending ? 'Sending link...' : 'Send reset link'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        Remember am?{' '}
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
