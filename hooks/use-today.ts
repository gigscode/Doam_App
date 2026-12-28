'use client'

import { useSyncExternalStore } from 'react'
import { todayISO } from '@/lib/dates'

const subscribe = () => () => {}

/**
 * Returns the viewer's local date after hydration. The server snapshot is empty so
 * overdue labels never depend on the server's timezone or trigger a hydration mismatch.
 */
export function useToday() {
  return useSyncExternalStore(
    subscribe,
    () => todayISO(),
    () => '',
  )
}
