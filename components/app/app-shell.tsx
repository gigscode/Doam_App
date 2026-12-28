'use client'

import { useState } from 'react'
import { MenuIcon } from 'lucide-react'
import { SWRConfig } from 'swr'
import { SidebarContent } from '@/components/app/sidebar-content'
import { Wordmark } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import type { ListSummary } from '@/lib/types'

type ShellUser = { id: string; name: string; email: string }

type AppShellProps = {
  user: ShellUser
  initialLists: ListSummary[]
  children: React.ReactNode
}

export function AppShell({ user, initialLists, children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <SWRConfig value={{ fallback: { '/api/lists': { lists: initialLists } } }}>
      <div className="flex min-h-svh bg-background">
        <aside className="sticky top-0 hidden h-svh w-72 shrink-0 flex-col border-r-2 border-border lg:flex">
          <SidebarContent user={user} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-2 border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
            <Wordmark href="/app" compact />
            <div className="flex items-center gap-1">
              <ThemeToggle className="size-10" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-10 rounded-xl border-2 bg-card"
                aria-label="Open lists menu"
                onClick={() => setMobileNavOpen(true)}
              >
                <MenuIcon />
              </Button>
            </div>
          </header>

          <main id="main" className="flex-1">
            {children}
          </main>
        </div>
      </div>

      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-0 left-0 h-svh w-[86vw] max-w-xs translate-x-0 translate-y-0 gap-0 rounded-none rounded-r-2xl border-0 border-r-2 border-sidebar-border bg-sidebar p-0 sm:max-w-xs"
        >
          <DialogTitle className="sr-only">Lists menu</DialogTitle>
          <SidebarContent
            user={user}
            onNavigate={() => setMobileNavOpen(false)}
            onClose={() => setMobileNavOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </SWRConfig>
  )
}
