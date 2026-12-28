'use client'

import { useState } from 'react'
import { BellIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { type NotificationPermission } from '@/hooks/use-reminders'

type ReminderPromptProps = {
  permission: NotificationPermission
  onAllow: () => Promise<NotificationPermission>
}

export function ReminderPrompt({ permission, onAllow }: ReminderPromptProps) {
  const [dismissed, setDismissed] = useState(false)
  const [pending, setPending] = useState(false)

  // Only show when permission hasn't been decided yet.
  if (dismissed || permission !== 'default') return null

  async function handleAllow() {
    setPending(true)
    await onAllow()
    setPending(false)
  }

  return (
    <div
      role="banner"
      className="flex items-center gap-3 border-b-2 border-border bg-card px-4 py-3 sm:px-6"
    >
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-primary text-ink">
        <BellIcon className="size-4" />
      </span>
      <p className="min-w-0 flex-1 text-sm font-medium leading-snug">
        Allow notifications so Do Am can remind you when something is due.
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={pending}
          onClick={() => void handleAllow()}
          className="h-8 rounded-lg border-2 border-ink px-3 text-xs font-bold"
        >
          {pending ? 'Asking...' : 'Allow'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Dismiss notification prompt"
          onClick={() => setDismissed(true)}
          className="size-8 rounded-lg text-muted-foreground"
        >
          <XIcon className="size-4" />
        </Button>
      </div>
    </div>
  )
}
