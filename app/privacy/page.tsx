import type { Metadata } from 'next'
import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Do Am collects, uses and protects your personal information.',
}

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: December 2026</p>
          </div>

          <div className="flex flex-col gap-8 text-base leading-relaxed">
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Who we are</h2>
              <p className="text-muted-foreground">
                Do Am is a simple shared to-do list app. When you use Do Am, your data is handled
                by the team behind this product. If you have any questions about this policy, reach
                us at{' '}
                <a
                  href="mailto:privacy@doam.app"
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                >
                  privacy@doam.app
                </a>
                .
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                What we collect
              </h2>
              <ul className="flex flex-col gap-2 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <span className="font-semibold text-foreground">Account information</span> —
                    your name, email address, and a hashed password when you create an account.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <span className="font-semibold text-foreground">List and item data</span> —
                    the names of your lists, the text of your items, due dates, and completion
                    status.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <span className="font-semibold text-foreground">Usage data</span> — basic
                    analytics from Vercel Analytics (page views, referrers). No cross-site tracking,
                    no advertising identifiers.
                  </span>
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                How we use it
              </h2>
              <ul className="flex flex-col gap-2 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>To run your account and show you your lists across devices.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    To send transactional emails — email confirmation when you sign up, and
                    password reset links when you request one. We do not send marketing emails.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>To understand how the app is used so we can improve it.</span>
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Who we share it with
              </h2>
              <p className="text-muted-foreground">
                We do not sell your data. We use the following third-party services to run the app:
              </p>
              <ul className="flex flex-col gap-2 text-muted-foreground">
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <span className="font-semibold text-foreground">Supabase</span> — stores your
                    account, lists, and items in a Postgres database hosted on AWS. See their{' '}
                    <a
                      href="https://supabase.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                    >
                      privacy policy
                    </a>
                    .
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    <span className="font-semibold text-foreground">Vercel</span> — hosts and
                    serves the app. See their{' '}
                    <a
                      href="https://vercel.com/legal/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                    >
                      privacy policy
                    </a>
                    .
                  </span>
                </li>
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Your rights</h2>
              <p className="text-muted-foreground">
                You can delete your account at any time from your account settings page. This
                permanently removes your profile, all your lists, and all your items from our
                database. If you want a copy of your data before you delete it, email us at{' '}
                <a
                  href="mailto:privacy@doam.app"
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                >
                  privacy@doam.app
                </a>{' '}
                and we will send it to you within 30 days.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Data retention
              </h2>
              <p className="text-muted-foreground">
                We keep your data for as long as your account is active. When you delete your
                account, your data is removed immediately. Supabase may retain database backups
                for up to 30 days as part of their standard backup policy.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Cookies</h2>
              <p className="text-muted-foreground">
                We use a single session cookie to keep you logged in. It is set by Supabase Auth
                and is essential for the app to work. We do not use advertising cookies or any
                third-party tracking cookies.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                Changes to this policy
              </h2>
              <p className="text-muted-foreground">
                If we make significant changes, we will update the date at the top of this page.
                Continued use of Do Am after a change means you accept the updated policy.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">Contact</h2>
              <p className="text-muted-foreground">
                Questions or concerns? Email us at{' '}
                <a
                  href="mailto:privacy@doam.app"
                  className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-4"
                >
                  privacy@doam.app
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
            href="/terms"
            className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Terms
          </Link>
        </div>
      </footer>
    </div>
  )
}
