import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-border bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-col gap-1">
          <Wordmark href="/" compact />
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Do Am. Small lists, finished things.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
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
            Create account
          </Link>
          <span aria-hidden="true" className="text-border">|</span>
          <Link
            href="/privacy"
            className="rounded-md text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="rounded-md text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  )
}
