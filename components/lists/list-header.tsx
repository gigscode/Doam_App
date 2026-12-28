import { PencilIcon, Share2Icon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ListDetail } from '@/lib/types'

type ListHeaderProps = {
  list: ListDetail
  onShare: () => void
  onRename: () => void
  onDelete: () => void
}

export function ListHeader({ list, onShare, onRename, onDelete }: ListHeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-full sm:basis-auto">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border-2 border-ink bg-primary px-2.5 py-0.5 text-[11px] font-bold tracking-[0.1em] text-ink uppercase">
              {list.isOwner ? 'Your list' : `Shared by ${list.owner.name.split(' ')[0]}`}
            </span>
            {list.members.length > 1 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                {list.members.length} people on am
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 font-display text-4xl leading-[0.94] font-extrabold tracking-[-0.04em] break-words text-balance sm:text-5xl">
            {list.name}
          </h1>
        </div>

        {list.isOwner ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onShare}
              className="h-10 rounded-xl border-2 bg-card px-3.5 font-semibold"
            >
              <Share2Icon data-icon="inline-start" />
              Share
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onRename}
              className="h-10 rounded-xl border-2 bg-card px-3.5 font-semibold"
            >
              <PencilIcon data-icon="inline-start" />
              Rename
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onDelete}
              className="h-10 rounded-xl border-2 bg-card px-3.5 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  )
}
