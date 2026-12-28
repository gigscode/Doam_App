import Link from 'next/link'
import { Wordmark } from '@/components/brand/logo'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <main
      id="main"
      className="brand-grid flex min-h-svh flex-col items-center justify-center gap-8 bg-background px-5 py-12 text-center"
    >
      <Wordmark href="/" />
      <div className="flex max-w-md flex-col items-center gap-3">
        <span className="inline-flex items-center rounded-full border-2 border-ink bg-primary px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-ink uppercase">
          404
        </span>
        <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
          This page no dey.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          The link may be old, or the list was deleted. Head back to your lists and continue from
          there.
        </p>
      </div>
      <Link
        href="/app"
        className={cn(
          buttonVariants({ size: 'lg' }),
          'poster-shadow-sm h-12 rounded-xl border-2 border-ink px-5 text-base font-bold',
        )}
      >
        Back to your lists
      </Link>
    </main>
  )
}
