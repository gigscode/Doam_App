import Link from 'next/link'
import { PrimaryCta } from '@/components/landing/primary-cta'

export function CtaBand() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="brand-grid border-b-2 border-ink bg-primary text-primary-foreground"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2
            id="cta-heading"
            className="font-display text-4xl leading-[0.95] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl"
          >
            Your first list is one line away.
          </h2>
          <p className="text-lg leading-relaxed font-medium text-primary-foreground/85">
            Create an account with your email and put down the one thing you must not forget.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4">
          <PrimaryCta href="/signup">Start your first list</PrimaryCta>
          <Link
            href="/login"
            className="rounded-md text-sm font-bold text-primary-foreground underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ink/50 focus-visible:outline-none"
          >
            Already have a list? Log in
          </Link>
        </div>
      </div>
    </section>
  )
}
