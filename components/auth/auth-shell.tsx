import { CheckIcon } from 'lucide-react'
import { Wordmark } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme-toggle'

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
      <section
        aria-label="About Do Am"
        className="brand-grid relative hidden overflow-hidden border-r-2 border-[color:var(--ink)] bg-primary p-10 text-[color:var(--ink)] lg:flex lg:flex-col lg:justify-between xl:p-14"
      >
        <div className="w-fit rounded-2xl border-2 border-[color:var(--ink)] bg-[color:var(--cream)] px-4 py-2.5">
          <Wordmark href="/" tone="ink" />
        </div>

        <div className="flex max-w-xl flex-col gap-6">
          <h1 className="font-display text-6xl leading-[0.93] font-extrabold tracking-[-0.04em] text-balance xl:text-7xl">
            Small small, you go finish am.
          </h1>
          <p className="max-w-md text-lg leading-relaxed font-medium text-[color:var(--ink)]/80">
            One list. The next thing. Tick am off. Then the next. No noise, no twenty menus.
          </p>
        </div>

        <div className="relative max-w-md">
          <div className="poster-shadow -rotate-1 rounded-2xl border-2 border-[color:var(--ink)] bg-[color:var(--card)] p-5 text-card-foreground">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
                Next thing
              </span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Due today
              </span>
            </div>
            <p className="mt-3 font-display text-3xl leading-tight font-bold text-balance">
              Buy fuel for the generator
            </p>
            <div className="mt-5 flex items-center gap-3">
              <span className="poster-shadow-sm inline-flex h-11 items-center gap-2 rounded-xl border-2 border-[color:var(--ink)] bg-primary px-4 font-bold text-[color:var(--ink)]">
                <CheckIcon className="size-5" />
                Done am
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  2 more
                </span>
                <span className="text-sm font-medium">waiting behind am</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex min-w-0 flex-col bg-background">
        <header className="flex items-center justify-between gap-4 p-5 sm:px-8 lg:justify-end">
          <Wordmark href="/" compact className="lg:hidden" />
          <ThemeToggle />
        </header>
        <main id="main" className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
        <footer className="px-5 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          Built for the one thing you must not forget today.
        </footer>
      </div>
    </div>
  )
}
