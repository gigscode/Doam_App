'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckIcon, LogOutIcon, PlusIcon, Settings2Icon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { CreateListDialog } from '@/components/app/create-list-dialog'
import { Wordmark } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useLists } from '@/hooks/use-lists'
import { initials } from '@/lib/dates'
import { createClient } from '@/lib/supabase/client'
import type { ListSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

type ShellUser = { id: string; name: string; email: string }

type SidebarContentProps = {
  user: ShellUser
  onNavigate?: () => void
  onClose?: () => void
}

function ListLink({
  list,
  active,
  onNavigate,
}: {
  list: ListSummary
  active: boolean
  onNavigate?: () => void
}) {
  return (
    <li>
      <Link
        href={`/app/lists/${list.id}`}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
          active
            ? 'poster-shadow-sm border-ink bg-primary font-bold text-ink'
            : 'border-transparent font-medium text-sidebar-foreground hover:border-border hover:bg-sidebar-accent',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md border-2 text-[11px] font-bold',
            active
              ? 'border-ink bg-ink text-cream'
              : 'border-sidebar-border bg-sidebar text-sidebar-foreground',
          )}
        >
          {list.openCount > 0 ? list.openCount : <CheckIcon className="size-3.5" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm">{list.name}</span>
          {!list.isOwner ? (
            <span
              className={cn(
                'truncate text-[11px] font-normal',
                active ? 'text-ink/70' : 'text-muted-foreground',
              )}
            >
              from {list.ownerName}
            </span>
          ) : null}
        </span>
        {list.openCount > 0 ? (
          <span className="sr-only">{list.openCount} open</span>
        ) : (
          <span className="sr-only">All done</span>
        )}
      </Link>
    </li>
  )
}

export function SidebarContent({ user, onNavigate, onClose }: SidebarContentProps) {
  const pathname = usePathname()
  const { lists, isLoading } = useLists()
  const [createOpen, setCreateOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const ownedLists = lists.filter((list) => list.isOwner)
  const sharedLists = lists.filter((list) => !list.isOwner)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      // Full navigation clears SWR and any previous account's data.
      window.location.assign('/login')
    } catch {
      setSigningOut(false)
      toast.error('We could not log you out. Try again.')
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col gap-4 p-4 pt-5">
        <div className="flex items-center justify-between gap-2">
          <Wordmark href="/app" compact />
          {onClose ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close lists menu"
              onClick={onClose}
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
        <Button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="poster-shadow-sm h-11 w-full justify-start rounded-xl border-2 border-ink px-4 text-base font-bold active:translate-y-0.5 active:shadow-none"
        >
          <PlusIcon data-icon="inline-start" />
          New list
        </Button>
      </div>

      <nav
        aria-label="Lists"
        className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-3"
      >
        <section aria-labelledby="sidebar-my-lists" className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <h2
              id="sidebar-my-lists"
              className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase"
            >
              My lists
            </h2>
            <span className="text-[11px] font-semibold text-muted-foreground">
              {ownedLists.length}
            </span>
          </div>

          {isLoading && lists.length === 0 ? (
            <p className="px-2 text-sm text-muted-foreground">Loading your lists...</p>
          ) : ownedLists.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {ownedLists.map((list) => (
                <ListLink
                  key={list.id}
                  list={list}
                  active={pathname === `/app/lists/${list.id}`}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          ) : (
            <p className="px-2 text-sm leading-relaxed text-muted-foreground">
              No list yet. Create one above.
            </p>
          )}
        </section>

        {sharedLists.length > 0 ? (
          <section aria-labelledby="sidebar-shared-lists" className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <h2
                id="sidebar-shared-lists"
                className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase"
              >
                Shared with me
              </h2>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {sharedLists.length}
              </span>
            </div>
            <ul className="flex flex-col gap-1">
              {sharedLists.map((list) => (
                <ListLink
                  key={list.id}
                  list={list}
                  active={pathname === `/app/lists/${list.id}`}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </section>
        ) : null}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t-2 border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-primary text-sm font-extrabold text-ink"
          >
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
            className="h-9 flex-1 justify-center rounded-xl border-2 bg-transparent font-semibold"
          >
            {signingOut ? <Spinner data-icon="inline-start" /> : <LogOutIcon data-icon="inline-start" />}
            {signingOut ? 'Signing out...' : 'Log out'}
          </Button>
          <Link
            href="/app/account"
            aria-label="Account settings"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-sidebar-border text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Settings2Icon className="size-4" />
          </Link>
          <ThemeToggle className="size-9 rounded-xl border border-sidebar-border" />
        </div>
      </div>

      <CreateListDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
