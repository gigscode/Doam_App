'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MailCheckIcon } from 'lucide-react'
import { describeSignUpError } from '@/components/auth/auth-errors'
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
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { MIN_PASSWORD_LENGTH, signUpSchema } from '@/lib/validators'

type FieldErrors = { name?: string; email?: string; password?: string }

function authCallbackUrl() {
  return (
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
  )
}

export function SignupForm({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sentEmail, setSentEmail] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!configured) {
      setFormError('Supabase no connect yet. Add the Supabase env vars, then create your account.')
      return
    }

    const parsed = signUpSchema.safeParse({ name, email, password })
    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if ((key === 'name' || key === 'email' || key === 'password') && !nextErrors[key]) {
          nextErrors[key] = issue.message
        }
      }
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setPending(true)

    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: authCallbackUrl(),
          data: { name: parsed.data.name },
        },
      })

      if (error) {
        setFormError(describeSignUpError(error))
        return
      }

      if (data.session) {
        router.replace('/app')
        router.refresh()
        return
      }

      setSentEmail(parsed.data.email)
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (sentEmail) {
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
            We sent a confirmation link to <span className="font-semibold text-foreground">{sentEmail}</span>.
            Open it to finish creating your account, then log in.
          </p>
        </header>

        <div className="flex flex-col gap-3">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'poster-shadow-sm h-12 w-full rounded-xl border-2 border-ink text-base font-bold active:translate-y-0.5 active:shadow-none',
            )}
          >
            Go to login
          </Link>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl"
            onClick={() => setSentEmail(null)}
          >
            Use another email
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
          Start here
        </p>
        <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          Start with one thing.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Create your account, put down the one thing you must not forget, and tick am off when you
          finish.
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

        <FieldGroup className="gap-4">
          <Field data-invalid={Boolean(errors.name) || undefined}>
            <FieldLabel htmlFor="name">What should we call you?</FieldLabel>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Ada Obi"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'signup-name-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            <FieldError
              id="signup-name-error"
              errors={errors.name ? [{ message: errors.name }] : undefined}
            />
          </Field>

          <Field data-invalid={Boolean(errors.email) || undefined}>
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
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            <FieldError
              id="signup-email-error"
              errors={errors.email ? [{ message: errors.email }] : undefined}
            />
          </Field>

          <Field data-invalid={Boolean(errors.password) || undefined}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'signup-password-error' : 'signup-password-hint'
              }
            />
            <FieldDescription id="signup-password-hint">
              Use at least {MIN_PASSWORD_LENGTH} characters. Something you no go forget.
            </FieldDescription>
            <FieldError
              id="signup-password-error"
              errors={errors.password ? [{ message: errors.password }] : undefined}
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
          {pending ? 'Creating your account...' : 'Create account'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Log in
        </Link>
      </p>

      <p className="text-xs text-muted-foreground">
        By creating an account you agree to our{' '}
        <Link
          href="/terms"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Terms
        </Link>{' '}
        and{' '}
        <Link
          href="/privacy"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  )
}
