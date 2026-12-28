import { CalendarDaysIcon, CircleAlertIcon } from 'lucide-react'
import { formatDueDate, formatDueTime, formatOverdueDate, isOverdue } from '@/lib/dates'
import type { ItemDto } from '@/lib/types'
import { cn } from '@/lib/utils'

type DueChipProps = {
  item: Pick<ItemDto, 'dueDate' | 'dueTime' | 'done'>
  today: string
  tone?: 'default' | 'onPrimary'
  className?: string
}

export function DueChip({ item, today, tone = 'default', className }: DueChipProps) {
  if (!item.dueDate) return null

  const overdue = isOverdue(item.dueDate, item.done, today)
  const dateLabel = overdue
    ? formatOverdueDate(item.dueDate, today)
    : formatDueDate(item.dueDate, today)
  const timeLabel = formatDueTime(item.dueTime)
  const label = timeLabel ? `${dateLabel} at ${timeLabel}` : dateLabel

  if (overdue) {
    return (
      <span
        className={cn(
          'inline-flex w-fit items-center gap-1.5 rounded-full bg-destructive px-2.5 py-1 text-xs font-bold text-destructive-foreground',
          className,
        )}
      >
        <CircleAlertIcon className="size-3.5" aria-hidden="true" />
        {label}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        tone === 'onPrimary'
          ? 'border-ink/25 bg-cream text-ink'
          : 'border-border bg-muted text-muted-foreground',
        className,
      )}
    >
      <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
