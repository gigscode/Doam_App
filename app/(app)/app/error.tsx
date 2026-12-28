'use client'

import { useEffect } from 'react'
import { RefreshCwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[do-am] Page error', error)
  }, [error])

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-5 py-12 sm:px-8">
      <span className="inline-flex items-center rounded-full border-2 border-ink bg-primary px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-ink uppercase">
        Something went wrong
      </span>
      <h1 className="font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance">
        Something spoil for our side.
      </h1>
      <p className="text-base leading-relaxed text-muted-foreground">
        Your lists are still safe. Try that page again, or go back to your lists.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={reset}
          className="h-11 rounded-xl border-2 border-ink px-4 font-bold"
        >
          <RefreshCwIcon data-icon="inline-start" />
          Try again
        </Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<a href="/app" />}
          className="h-11 rounded-xl border-2 px-4 font-semibold"
        >
          Back to your lists
        </Button>
      </div>
    </div>
  )
}
