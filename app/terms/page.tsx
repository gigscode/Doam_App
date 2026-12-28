import type { Metadata } from 'next'
import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that govern your use of Do Am.',
}

export default function TermsPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b-2 border-border">
        <div className="mx-auto flex w-full max-w-3xl items-center px-5 py-4 sm:px-8">
          <Wordmark href="/" compact />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Legal
            </p>
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
              Terms of Service
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: December 2026</p>
          </div>

          <div className="flex flex-col gap-8 text-base leading-relaxed">
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                What Do Am is
              </h2>
              <p className="text-muted-foreground">
                Do Am is a shared to-do list web app. By creating an account and using the service,
                you agree to these terms. If you do not agree, do not use Do Am.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Your account</h2>
              <ul className="flex flex-col gap-2 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>You must be at least 13 years old to create an account.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    You are responsible for keeping your password secure. Do not share it with
                    anyone.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    You are responsible for all activity that happens under your account.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>One person, one account. Do not create accounts on behalf of others.</span>
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                What you can and cannot do
              </h2>
              <p className="text-muted-foreground">
                Do Am is for personal and collaborative task management. You may use it to manage
                your own tasks and share lists with people you trust.
              </p>
              <p className="text-muted-foreground">You may not use Do Am to:</p>
              <ul className="flex flex-col gap-2 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>Store illegal content or use the service for unlawful purposes.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    Attempt to access another user's data, reverse-engineer the app, or probe for
                    security vulnerabilities without written permission.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    Use automated scripts or bots to create accounts or interact with the service
                    in a way that places unreasonable load on our infrastructure.
                  </span>
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Your data</h2>
              <p className="text-muted-foreground">
                You own the content you put into Do Am. We do not claim any rights over your lists
                or items. By using Do Am, you give us permission to store and process that content
                in order to provide the service.
              </p>
              <p className="text-muted-foreground">
                You can delete your account at any time. This permanently removes all your data.
                See our{' '}
                <Link
                  href="/privacy"
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                >
                  Privacy Policy
                </Link>{' '}
                for details on how we handle your information.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Service availability
              </h2>
              <p className="text-muted-foreground">
                We try to keep Do Am running but we cannot guarantee uninterrupted access. We may
                update, change, or shut down the service at any time. We will give reasonable notice
                before a permanent shutdown wherever possible.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                No warranty
              </h2>
              <p className="text-muted-foreground">
                Do Am is provided as-is, without any warranty of fitness for a particular purpose.
                We are not responsible for data loss, missed deadlines, or any damages arising from
                your use of the service.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Termination
              </h2>
              <p className="text-muted-foreground">
                You can close your account at any time from your account settings. We reserve the
                right to suspend or terminate accounts that violate these terms, with or without
                notice.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Changes to these terms
              </h2>
              <p className="text-muted-foreground">
                We may update these terms from time to time. We will update the date at the top of
                this page when we do. Continued use of Do Am after a change means you accept the
                updated terms.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Contact</h2>
              <p className="text-muted-foreground">
                Questions about these terms? Email us at{' '}
                <a
                  href="mailto:legal@doam.app"
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                >
                  legal@doam.app
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t-2 border-border">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Do Am
          </p>
          <Link
            href="/privacy"
            className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  )
}
