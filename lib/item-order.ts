import type { ItemDto } from '@/lib/types'

/** Open items in their manual order first, then done items newest-completed first. */
export function sortItemsForDisplay(items: ItemDto[]): ItemDto[] {
  return [...items].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (!a.done) {
      return a.sortOrder - b.sortOrder || (a.createdAt ?? '').localeCompare(b.createdAt ?? '')
    }
    const aDone = a.completedAt ?? a.updatedAt ?? ''
    const bDone = b.completedAt ?? b.updatedAt ?? ''
    return bDone.localeCompare(aDone) || a.sortOrder - b.sortOrder
  })
}
