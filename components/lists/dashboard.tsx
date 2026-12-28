'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRightIcon, CheckIcon, PlusIcon } from 'lucide-react'
import { CreateListDialog } from '@/components/app/create-list-dialog'
import { InlineCreateList } from '@/components/lists/inline-create-list'
import { Button } from '@/components/ui/button'
import { useLists } from '@/hooks/use-lists'
import type { ListSummary } from '@/lib/types'

type DashboardProps = {
  user: { id: string; name: string; email: string }
}

function ListCard({ list }: { list: ListSummary }) {
  const total = list.openCount + list.doneCount
  const progress = total > 0 ? Math.round((list.doneCount / total) * 100) : 0

  return (
    <Link
      href={`/app/lists/${list.id}`}
      className="group flex flex-col justify-between gap-6 rounded-2xl border-2 border-border bg-card p-5 transition-all hover:border-ink hover:shadow-[4px_4px_0_0_var(--ink)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
            {list.isOwner ? 'My list' : `Shared by ${list.ownerName.split(' ')[0]}`}
          </span>
          {list.openCount === 0 && total > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-bold text-success">
              <CheckIcon className="size-3" strokeWidth={3} />
              All done
            </span>
          ) : null}
        </div>
        <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.025em] break-words text-balance">
          {list.name}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-muted-foreground">
            {total === 0
              ? 'Nothing on am yet'
              : `${list.openCount} open · ${list.doneCount} done`}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
            Open
            <ArrowUpRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function Dashboard({ user }: DashboardProps) {
  const { lists, error, isLoading } = useLists()
  const [createOpen, setCreateOpen] = useState(false)
  const firstName = user.name.split(' ')[0] || user.name

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Your space
          </p>
          <h1 className="font-display text-4xl leading-[0.95] font-extrabold tracking-[-0.04em] text-balance sm:text-5xl">
            Welcome, {firstName}.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Pick a list, or start a new one. One thing at a time.
          </p>
        </div>

        {lists.length > 0 ? (
          <Button
            type="button"
            size="lg"
            onClick={() => setCreateOpen(true)}
            className="poster-shadow-sm h-11 shrink-0 rounded-xl border-2 border-ink px-4 text-base font-bold active:translate-y-0.5 active:shadow-none"
          >
            <PlusIcon data-icon="inline-start" />
            New list
          </Button>
        ) : null}
      </header>

      {error && lists.length === 0 ? (
        <section
          role="alert"
          className="rounded-2xl border-2 border-destructive bg-destructive/5 p-5 text-base font-medium text-destructive"
        >
          We could not load your lists. Check your connection, then refresh the page.
        </section>
      ) : isLoading && lists.length === 0 ? (
        <p className="text-base text-muted-foreground">Loading your lists...</p>
      ) : lists.length === 0 ? (
        <section
          aria-labelledby="first-list-heading"
          className="poster-shadow flex flex-col gap-6 rounded-2xl border-2 border-ink bg-card p-5 text-card-foreground sm:p-8 lg:p-10"
        >
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center rounded-full border-2 border-ink bg-primary px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-ink uppercase">
              Nothing on the list yet
            </span>
            <h2
              id="first-list-heading"
              className="max-w-2xl font-display text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl"
            >
              Start with the one thing you must not forget today.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Name your list, add that one thing, then tick am off. You can share the list after, if
              other people need to see am too.
            </p>
          </div>
          <InlineCreateList />
        </section>
      ) : (
        <section aria-labelledby="lists-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="lists-heading"
              className="font-display text-2xl font-bold tracking-[-0.02em]"
            >
              Your lists
            </h2>
            <span className="text-sm font-medium text-muted-foreground">
              {lists.length} {lists.length === 1 ? 'list' : 'lists'}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {lists.map((list) => (
              <ListCard key={list.id} list={list} />
            ))}
          </div>
        </section>
      )}

      <CreateListDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
