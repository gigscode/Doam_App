'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { describeSignInError } from '@/components/auth/auth-errors'
import { PasswordInput } from '@/components/auth/password-input'
import { SupabaseNotice } from '@/components/auth/supabase-notice'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { createClient } from '@/lib/supabase/client'
import { loginSchema } from '@/lib/validators'

type FieldErrors = { email?: string; password?: string }

type LoginFormProps = {
  configured: boolean
  linkError?: boolean
}

export function LoginForm({ configured, linkError = false }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(
    linkError ? 'That link no work again. Request a fresh one and try again.' : null,
  )
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (!configured) {
      setFormError('Supabase no connect yet. Add the Supabase env vars, then log in.')
      return
    }

    const parsed = loginSchema.safeParse({ email, password })
    if (!parsed.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if ((key === 'email' || key === 'password') && !nextErrors[key]) {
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
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      })

      if (error) {
        setFormError(describeSignInError(error))
        return
      }

      router.replace('/app')
      router.refresh()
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
          Welcome back
        </p>
        <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          Your list still dey.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Log in and continue from where you stopped.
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
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            <FieldError
              id="login-email-error"
              errors={errors.email ? [{ message: errors.email }] : undefined}
            />
          </Field>

          <Field data-invalid={Boolean(errors.password) || undefined}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link
                href="/forgot-password"
                className="rounded-md text-sm font-medium underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
            />
            <FieldError
              id="login-password-error"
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
          {pending ? 'Logging in...' : 'Log in'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        New here?{' '}
        <Link
          href="/signup"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
