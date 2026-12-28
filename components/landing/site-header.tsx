import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <Wordmark href="/" compact />

        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'lg' }),
              'hidden h-10 rounded-xl px-3.5 text-sm font-bold min-[430px]:inline-flex',
            )}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'poster-shadow-sm h-10 rounded-xl border-2 border-ink px-4 text-sm font-bold active:translate-y-0.5 active:shadow-none',
            )}
          >
            Start a list
          </Link>
        </nav>
      </div>
    </header>
  )
}
