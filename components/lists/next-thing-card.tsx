import { CheckIcon } from 'lucide-react'
import { DueChip } from '@/components/lists/due-chip'
import { Button } from '@/components/ui/button'
import type { ItemDto } from '@/lib/types'

type NextThingCardProps = {
  item: ItemDto
  openCount: number
  today: string
  onDone: (item: ItemDto) => void
  pending: boolean
}

export function NextThingCard({ item, openCount, today, onDone, pending }: NextThingCardProps) {
  return (
    <section
      aria-labelledby="next-thing-heading"
      className="poster-shadow relative rounded-2xl border-2 border-ink bg-primary p-5 text-ink sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="next-thing-heading"
              className="text-[11px] font-bold tracking-[0.2em] text-ink/70 uppercase"
            >
              Next thing
            </h2>
            <DueChip item={item} today={today} tone="onPrimary" />
          </div>
          <p className="mt-3 font-display text-3xl leading-[1.04] font-bold tracking-[-0.025em] break-words text-balance sm:text-4xl">
            {item.text}
          </p>
          {openCount > 1 ? (
            <p className="mt-3 text-sm font-semibold text-ink/70">
              {openCount - 1} more waiting behind am.
            </p>
          ) : null}
        </div>

        <Button
          type="button"
          onClick={() => onDone(item)}
          disabled={pending}
          aria-label={`Mark "${item.text}" as done`}
          className="poster-shadow-sm h-12 shrink-0 rounded-xl border-2 border-ink bg-ink px-5 text-base font-bold text-cream hover:bg-ink/90 active:translate-y-0.5 active:shadow-none"
        >
          <CheckIcon data-icon="inline-start" />
          Done am
        </Button>
      </div>
    </section>
  )
}
