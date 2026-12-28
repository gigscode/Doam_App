'use client'

import { useEffect, useRef, useState } from 'react'
import { dueDateTimeISO } from '@/lib/dates'
import type { ItemDto } from '@/lib/types'

export type NotificationPermission = 'default' | 'granted' | 'denied' | 'unsupported'

/** Returns the current Notification permission state. */
function getPermission(): NotificationPermission {
  if (typeof window === 'undefined') return 'default'
  if (!('Notification' in window)) return 'unsupported'
  return Notification.permission as NotificationPermission
}

/**
 * Registers the Service Worker, tracks notification permission, and syncs
 * reminder items to the SW whenever the item list changes.
 */
export function useReminders(items: ItemDto[]) {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const swRef = useRef<ServiceWorkerRegistration | null>(null)

  // Register SW once on mount.
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return

    setPermission(getPermission())

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        swRef.current = reg
      })
      .catch((err) => {
        console.warn('[do-am] SW registration failed', err)
      })
  }, [])

  // Sync reminders to SW whenever items change.
  useEffect(() => {
    const sw = swRef.current?.active
    if (!sw) return

    const now = Date.now()
    const reminders = items
      .filter((item) => !item.done && item.dueDate && item.dueTime)
      .map((item) => ({
        id: item.id,
        listId: item.listId,
        text: item.text,
        fireAt: dueDateTimeISO(item.dueDate!, item.dueTime!),
      }))
      // Only keep future reminders (up to 7 days ahead to avoid stale data).
      .filter((r) => {
        const t = new Date(r.fireAt).getTime()
        return t > now && t < now + 7 * 24 * 60 * 60 * 1000
      })

    sw.postMessage({ type: 'SYNC_REMINDERS', reminders })
  }, [items])

  async function requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) return 'unsupported'
    const result = await Notification.requestPermission()
    setPermission(result as NotificationPermission)
    return result as NotificationPermission
  }

  return { permission, requestPermission }
}
