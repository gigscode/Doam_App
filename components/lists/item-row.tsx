'use client'

import { useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core'
import { CheckIcon, GripVerticalIcon, PencilIcon, Trash2Icon, XIcon } from 'lucide-react'
import { DueChip } from '@/components/lists/due-chip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { errorMessage } from '@/lib/client'
import { isOverdue } from '@/lib/dates'
import { isImeEnter } from '@/lib/keyboard'
import type { ItemDto } from '@/lib/types'
import { cn } from '@/lib/utils'
import { itemTextSchema } from '@/lib/validators'

export type DragHandleConfig = {
  setActivatorNodeRef: (node: HTMLElement | null) => void
  listeners?: DraggableSyntheticListeners
  attributes?: DraggableAttributes
}

export type ItemRowProps = {
  item: ItemDto
  today: string
  busy?: boolean
  dragging?: boolean
  dragHandle?: DragHandleConfig
  containerRef?: (node: HTMLLIElement | null) => void
  style?: CSSProperties
  onToggle: (item: ItemDto) => void | Promise<void>
  onEdit: (item: ItemDto, text: string) => Promise<void>
  onDelete: (item: ItemDto) => void | Promise<void>
}

export function ItemRow({
  item,
  today,
  busy = false,
  dragging = false,
  dragHandle,
  containerRef,
  style,
  onToggle,
  onEdit,
  onDelete,
}: ItemRowProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)
  const [editError, setEditError] = useState<string | null>(null)
  const [editPending, setEditPending] = useState(false)

  const overdue = isOverdue(item.dueDate, item.done, today)

  function startEditing() {
    setDraft(item.text)
    setEditError(null)
    setEditing(true)
  }

  function cancelEditing() {
    setEditing(false)
    setEditError(null)
    setDraft(item.text)
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = itemTextSchema.safeParse(draft)
    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message ?? 'Write what you want to do.')
      return
    }
    if (parsed.data === item.text) {
      cancelEditing()
      return
    }

    setEditError(null)
    setEditPending(true)
    try {
      await onEdit(item, parsed.data)
      setEditing(false)
    } catch (error) {
      setEditError(errorMessage(error))
    } finally {
      setEditPending(false)
    }
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEditing()
    }
  }

  return (
    <li
      ref={containerRef}
      style={style}
      className={cn('relative', dragging && 'z-20 opacity-70')}
    >
      <div
        className={cn(
          'flex items-start gap-1 rounded-xl border-2 px-1 py-2 transition-colors sm:gap-2 sm:px-2',
          item.done
            ? 'border-transparent'
            : overdue
              ? 'border-transparent bg-destructive/5 hover:border-destructive/40'
              : 'border-transparent hover:border-border hover:bg-card',
        )}
      >
        {dragHandle ? (
          <button
            type="button"
            ref={dragHandle.setActivatorNodeRef}
            {...dragHandle.attributes}
            {...dragHandle.listeners}
            suppressHydrationWarning
            aria-label={`Reorder "${item.text}". Press space to pick up, use the arrow keys to move, space to drop.`}
            className="mt-0.5 inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing"
          >
            <GripVerticalIcon />
          </button>
        ) : null}

        <label className="relative mt-0.5 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={item.done}
            disabled={busy}
            onChange={() => void onToggle(item)}
            aria-label={item.done ? `Mark "${item.text}" as not done` : `Mark "${item.text}" as done`}
          />
          <span
            aria-hidden="true"
            className="inline-flex size-6 items-center justify-center rounded-md border-2 border-foreground/55 bg-card text-transparent transition-colors peer-checked:border-success peer-checked:bg-success peer-checked:text-success-foreground peer-hover:border-success peer-focus-visible:ring-3 peer-focus-visible:ring-ring/60 peer-disabled:opacity-50"
          >
            <CheckIcon className="size-4" strokeWidth={3.5} />
          </span>
        </label>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 self-center">
          {editing ? (
            <form onSubmit={handleEditSubmit} noValidate className="flex w-full flex-col gap-2">
              <div className="flex items-center gap-1.5">
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onFocus={(event) => event.currentTarget.select()}
                  onKeyDown={(event) => {
                    if (isImeEnter(event)) {
                      event.preventDefault()
                      return
                    }
                    handleEditKeyDown(event)
                  }}
                  aria-label={`Edit "${item.text}"`}
                  aria-invalid={Boolean(editError)}
                  aria-describedby={editError ? `edit-error-${item.id}` : undefined}
                  className="h-10 min-w-0 flex-1 rounded-lg px-2.5 text-base md:text-base"
                  autoFocus
                />
                <Button
                  type="submit"
                  size="icon-sm"
                  disabled={editPending}
                  aria-label="Save item"
                  className="size-10 rounded-lg"
                >
                  <CheckIcon />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={cancelEditing}
                  disabled={editPending}
                  aria-label="Cancel editing"
                  className="size-10 rounded-lg"
                >
                  <XIcon />
                </Button>
              </div>
              {editError ? (
                <p
                  id={`edit-error-${item.id}`}
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {editError}
                </p>
              ) : null}
            </form>
          ) : (
            <>
              <p
                className={cn(
                  'w-full text-base leading-relaxed font-medium break-words text-pretty',
                  item.done ? 'strike-done text-muted-foreground' : 'text-foreground',
                )}
              >
                {item.text}
              </p>
              <DueChip item={item} today={today} />
            </>
          )}
        </div>

        {!editing ? (
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={startEditing}
              disabled={busy}
              aria-label={`Edit "${item.text}"`}
              className="size-9 rounded-lg text-muted-foreground hover:text-foreground"
            >
              <PencilIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => void onDelete(item)}
              disabled={busy}
              aria-label={`Delete "${item.text}"`}
              className="size-9 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2Icon />
            </Button>
          </div>
        ) : null}
      </div>
    </li>
  )
}
