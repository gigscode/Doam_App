import { CheckIcon } from 'lucide-react'

export function PosterStack() {
  return (
    <figure className="mx-auto flex w-full max-w-sm flex-col sm:max-w-md lg:mx-0 lg:ml-auto">
      <div className="poster-shadow relative z-10 -rotate-1 rounded-2xl border-2 border-ink bg-card p-5 text-card-foreground sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
              Shared list
            </span>
            <span className="font-display text-2xl font-extrabold tracking-[-0.03em]">
              Today
            </span>
          </div>
          <div className="flex items-center" aria-hidden="true">
            <span className="flex size-8 items-center justify-center rounded-full border-2 border-ink bg-primary text-xs font-extrabold text-ink">
              C
            </span>
            <span className="-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-ink bg-cream text-xs font-extrabold text-ink">
              A
            </span>
          </div>
        </div>

        <ul className="mt-5 flex flex-col gap-3 text-base">
          <li className="flex items-center gap-3">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-success bg-success text-success-foreground">
              <CheckIcon className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
            </span>
            <span className="strike-done font-medium text-muted-foreground">Call Mama</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="size-5 shrink-0 rounded-md border-2 border-foreground/45" />
            <span className="min-w-0 flex-1 font-semibold">Send rent to Uncle Emeka</span>
            <span className="shrink-0 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              Due today
            </span>
          </li>
          <li className="flex items-center gap-3">
            <span className="size-5 shrink-0 rounded-md border-2 border-foreground/45" />
            <span className="font-medium">Book bus for Saturday</span>
          </li>
        </ul>
      </div>

      <div className="poster-shadow relative z-20 mx-3 -mt-3 rotate-1 rounded-2xl border-2 border-ink bg-primary p-5 text-ink sm:mx-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold tracking-[0.18em] uppercase">Next thing</span>
          <span className="rounded-full border border-ink/25 bg-cream px-2.5 py-0.5 text-xs font-semibold">
            Due today
          </span>
        </div>
        <p className="mt-3 font-display text-2xl leading-tight font-bold tracking-[-0.02em] text-balance sm:text-3xl">
          Buy fuel for the generator
        </p>
        <div className="mt-5 flex items-center gap-3">
          <span className="poster-shadow-sm inline-flex h-11 items-center gap-2 rounded-xl border-2 border-ink bg-cream px-4 text-[15px] font-bold text-ink">
            <CheckIcon className="size-5" strokeWidth={3} aria-hidden="true" />
            Done am
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[11px] font-bold tracking-[0.14em] uppercase">2 more</span>
            <span className="text-sm font-medium">waiting behind am</span>
          </span>
        </div>
      </div>

      <figcaption className="sr-only">
        Preview of a shared Do Am list called Today with three tasks. The yellow Next thing card
        highlights “Buy fuel for the generator” with a Done am button.
      </figcaption>
    </figure>
  )
}
