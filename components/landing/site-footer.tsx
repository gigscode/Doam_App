import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'

export function SiteFooter() {
  return (
    <footer className="bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-4">
          <Wordmark href="/" compact />
          <p className="hidden text-sm text-muted-foreground sm:block">
            Small lists, finished things.
          </p>
        </div>

        <nav aria-label="Footer" className="flex items-center gap-5 text-sm font-semibold">
          <Link
            href="/login"
            className="rounded-md text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-md text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Create an account
          </Link>
        </nav>
      </div>
    </footer>
  )
}
