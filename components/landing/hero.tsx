import Link from 'next/link'
import { PosterStack } from '@/components/landing/poster-stack'
import { PrimaryCta } from '@/components/landing/primary-cta'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="brand-grid border-b-2 border-ink bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-10 lg:py-20 xl:py-24">
        <div className="flex flex-col items-start gap-6">
          <h1
            id="hero-heading"
            className="font-display text-5xl leading-[0.93] font-extrabold tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl"
          >
            One list. One next thing. Done am.
          </h1>

          <p className="max-w-lg text-lg leading-relaxed font-medium text-primary-foreground/85 sm:text-xl">
            Do Am is a shared to-do list for the things you must not forget. Keep the next task
            loud and in front of you, share the list with the people helping you, and tick am off
            one by one.
          </p>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
            <PrimaryCta href="/signup">Start your first list</PrimaryCta>
            <Link
              href="/login"
              className="rounded-md text-base font-bold text-primary-foreground underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ink/50 focus-visible:outline-none"
            >
              Log in
            </Link>
          </div>

          <p className="text-sm font-medium text-primary-foreground/75">
            Email and password only. No card, no clutter.
          </p>
        </div>

        <PosterStack />
      </div>
    </section>
  )
}
