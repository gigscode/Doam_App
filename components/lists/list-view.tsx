'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CheckCheckIcon, GripVerticalIcon, ListTodoIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import useSWR, { useSWRConfig } from 'swr'
import { AddItemForm } from '@/components/lists/add-item-form'
import { DeleteListDialog } from '@/components/lists/delete-list-dialog'
import { ItemRow } from '@/components/lists/item-row'
import { ListHeader } from '@/components/lists/list-header'
import { NextThingCard } from '@/components/lists/next-thing-card'
import { RenameListDialog } from '@/components/lists/rename-list-dialog'
import { ShareDialog } from '@/components/lists/share-dialog'
import { SortableItemRow } from '@/components/lists/sortable-item-row'
import { ReminderPrompt } from '@/components/app/reminder-prompt'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Spinner } from '@/components/ui/spinner'
import { useReminders } from '@/hooks/use-reminders'
import { useToday } from '@/hooks/use-today'
import { ApiError, apiFetch, errorMessage, fetcher } from '@/lib/client'
import { sortItemsForDisplay } from '@/lib/item-order'
import type { ItemDto, ListDetail, ListPayload } from '@/lib/types'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'open' | 'done'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
]

type ListViewProps = {
  initialList: ListDetail
  currentUser: { id: string; name: string; email: string }
}

function ListEmpty({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Empty className="border-2 border-dashed border-border bg-card p-6 sm:p-8">
      <EmptyHeader className="max-w-md gap-3">
        <EmptyMedia
          variant="icon"
          className="mb-0 inline-flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-primary text-ink"
        >
          {icon}
        </EmptyMedia>
        <EmptyTitle className="font-display text-2xl font-bold tracking-[-0.02em] text-card-foreground">
          {title}
        </EmptyTitle>
        <EmptyDescription className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function ListView({ initialList, currentUser }: ListViewProps) {
  const router = useRouter()
  const { mutate: mutateGlobal } = useSWRConfig()
  const today = useToday()

  const listKey = `/api/lists/${initialList.id}`
  const { data, mutate } = useSWR<ListPayload>(listKey, fetcher, {
    fallbackData: { list: initialList },
  })
  const list = data?.list ?? initialList

  const [filter, setFilter] = useState<Filter>('all')
  const [busyItemId, setBusyItemId] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const { permission, requestPermission } = useReminders(list.items)

  const openItems = list.items.filter((item) => !item.done)
  const doneItems = list.items.filter((item) => item.done)
  const totalCount = list.items.length
  const completing = totalCount > 0 && openItems.length === 0
  const nextItem = openItems[0] ?? null
  const activeItem = activeId ? (openItems.find((item) => item.id === activeId) ?? null) : null

  async function refreshAll() {
    await Promise.all([mutate(), mutateGlobal('/api/lists')])
  }

  function leaveIfGone(error: unknown) {
    if (error instanceof ApiError && error.status === 404) {
      toast.error('This list is no longer available.')
      router.replace('/app')
      router.refresh()
      return true
    }
    return false
  }

  async function handleAddItem(text: string, dueDate: string | null, dueTime: string | null) {
    const tempId = `optimistic-${Date.now()}`
    const optimisticItem: ItemDto = {
      id: tempId,
      listId: list.id,
      text,
      done: false,
      dueDate,
      dueTime,
      sortOrder: list.items.filter((i) => !i.done).length,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    try {
      await mutate(
        async () => {
          await apiFetch(`/api/lists/${list.id}/items`, {
            method: 'POST',
            json: { text, ...(dueDate ? { dueDate } : {}), ...(dueTime ? { dueTime } : {}) },
          })
          return apiFetch<ListPayload>(listKey)
        },
        {
          optimisticData: {
            list: {
              ...list,
              items: sortItemsForDisplay([...list.items, optimisticItem]),
            },
          },
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      )
      await mutateGlobal('/api/lists')
    } catch (error) {
      if (!leaveIfGone(error)) throw error
    }
  }

  async function handleToggle(item: ItemDto) {
    if (busyItemId) return
    setBusyItemId(item.id)

    const nextDone = !item.done
    const optimisticItems = sortItemsForDisplay(
      list.items.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              done: nextDone,
              completedAt: nextDone ? new Date().toISOString() : null,
              sortOrder: nextDone ? entry.sortOrder : Number.MAX_SAFE_INTEGER,
            }
          : entry,
      ),
    )

    try {
      await mutate(
        async () => {
          await apiFetch(`/api/lists/${list.id}/items/${item.id}`, {
            method: 'PATCH',
            json: { done: nextDone },
          })
          return apiFetch<ListPayload>(listKey)
        },
        {
          optimisticData: { list: { ...list, items: optimisticItems } },
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      )
      await mutateGlobal('/api/lists')
    } catch (error) {
      if (!leaveIfGone(error)) toast.error(errorMessage(error))
    } finally {
      setBusyItemId(null)
    }
  }

  async function handleEdit(item: ItemDto, text: string) {
    try {
      await apiFetch(`/api/lists/${list.id}/items/${item.id}`, {
        method: 'PATCH',
        json: { text },
      })
      await refreshAll()
    } catch (error) {
      if (leaveIfGone(error)) throw new Error('This list is no longer available.')
      throw error
    }
  }

  async function handleDeleteItem(item: ItemDto) {
    if (busyItemId) return
    setBusyItemId(item.id)
    try {
      await apiFetch(`/api/lists/${list.id}/items/${item.id}`, { method: 'DELETE' })
      await refreshAll()
      toast.success('Item removed.')
    } catch (error) {
      if (!leaveIfGone(error)) toast.error(errorMessage(error))
    } finally {
      setBusyItemId(null)
    }
  }

  async function handleReorder(itemIds: string[]) {
    const orderIndex = new Map(itemIds.map((id, index) => [id, index]))
    const optimisticItems = sortItemsForDisplay(
      list.items.map((item) => {
        const index = orderIndex.get(item.id)
        return index === undefined ? item : { ...item, sortOrder: index }
      }),
    )

    try {
      await mutate(
        async () => {
          await apiFetch(`/api/lists/${list.id}/items/reorder`, {
            method: 'POST',
            json: { itemIds },
          })
          return apiFetch<ListPayload>(listKey)
        },
        {
          optimisticData: { list: { ...list, items: optimisticItems } },
          rollbackOnError: true,
          revalidate: false,
          populateCache: true,
        },
      )
      await mutateGlobal('/api/lists')
    } catch (error) {
      if (!leaveIfGone(error)) toast.error(errorMessage(error))
    }
  }

  async function handleClearCompleted() {
    setClearing(true)
    try {
      const { deleted } = await apiFetch<{ deleted: number }>(
        `/api/lists/${list.id}/items/clear-completed`,
        { method: 'POST' },
      )
      await refreshAll()
      if (deleted > 0) {
        toast.success(`${deleted} done ${deleted === 1 ? 'item' : 'items'} cleared.`)
      }
    } catch (error) {
      if (!leaveIfGone(error)) toast.error(errorMessage(error))
    } finally {
      setClearing(false)
    }
  }

  async function handleRename(name: string) {
    await apiFetch(`/api/lists/${list.id}`, { method: 'PATCH', json: { name } })
    await refreshAll()
  }

  async function handleDeleteList() {
    try {
      await apiFetch(`/api/lists/${list.id}`, { method: 'DELETE' })
      await mutateGlobal('/api/lists')
      setDeleteOpen(false)
      router.replace('/app')
      router.refresh()
    } catch (error) {
      if (leaveIfGone(error)) return
      throw error
    }
  }

  async function handleShare(email: string) {
    const { member } = await apiFetch<{ member: { name: string } }>(
      `/api/lists/${list.id}/members`,
      { method: 'POST', json: { email } },
    )
    await refreshAll()
    toast.success(`${member.name.split(' ')[0]} can now open this list.`)
  }

  async function handleRemoveMember(userId: string) {
    const removed = list.members.find((member) => member.userId === userId)
    await apiFetch(`/api/lists/${list.id}/members/${userId}`, { method: 'DELETE' })
    await refreshAll()
    toast.success(`${removed?.name.split(' ')[0] ?? 'That person'} no longer has access.`)
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)
    if (!over || active.id === over.id) return

    const oldIndex = openItems.findIndex((item) => item.id === active.id)
    const newIndex = openItems.findIndex((item) => item.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const moved = arrayMove(openItems, oldIndex, newIndex)
    void handleReorder(moved.map((item) => item.id))
  }

  const showNextCard = nextItem !== null && filter !== 'done'
  const showCompletion = completing && filter !== 'done'
  const showOpenSection = (filter === 'all' || filter === 'open') && openItems.length > 0
  const showDoneSection = (filter === 'all' || filter === 'done') && doneItems.length > 0

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-12">
      <ReminderPrompt permission={permission} onAllow={requestPermission} />
      <ListHeader
        list={list}
        onShare={() => setShareOpen(true)}
        onRename={() => setRenameOpen(true)}
        onDelete={() => setDeleteOpen(true)}
      />

      {showCompletion ? (
        <section
          aria-labelledby="completion-heading"
          className="poster-shadow-sm flex flex-col gap-2 rounded-2xl border-2 border-ink bg-success p-5 text-success-foreground sm:p-6"
        >
          <p className="text-[11px] font-bold tracking-[0.18em] uppercase">List clear</p>
          <h2
            id="completion-heading"
            className="font-display text-3xl leading-[1.02] font-bold tracking-[-0.02em] text-balance"
          >
            You don finish this list. Enjoy the small win.
          </h2>
          <p className="text-sm leading-relaxed font-medium">
            Every open item don clear. Add another one when you ready.
          </p>
        </section>
      ) : null}

      {showNextCard && nextItem ? (
        <NextThingCard
          item={nextItem}
          openCount={openItems.length}
          today={today}
          onDone={(item) => void handleToggle(item)}
          pending={busyItemId === nextItem.id}
        />
      ) : null}

      <AddItemForm onAdd={handleAddItem} autoFocus={totalCount === 0} />

      {totalCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter items"
            className="inline-flex rounded-xl border-2 border-border bg-card p-1"
          >
            {FILTERS.map((entry) => {
              const count =
                entry.value === 'all'
                  ? totalCount
                  : entry.value === 'open'
                    ? openItems.length
                    : doneItems.length
              const active = filter === entry.value
              return (
                <button
                  key={entry.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(entry.value)}
                  className={cn(
                    'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                    active
                      ? 'bg-ink text-cream'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {entry.label}
                  <span
                    className={cn(
                      'text-xs font-bold',
                      active ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {doneItems.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleClearCompleted()}
              disabled={clearing}
              className="h-9 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              {clearing ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon data-icon="inline-start" />
              )}
              {clearing ? 'Clearing...' : `Clear done (${doneItems.length})`}
            </Button>
          ) : null}
        </div>
      ) : null}

      {totalCount === 0 ? (
        <ListEmpty
          icon={<ListTodoIcon className="size-6" />}
          title="Nothing dey here yet."
          description="Add the first thing on your mind using the box above. One thing is enough to start."
        />
      ) : (
        <div className="flex flex-col gap-8">
          {showOpenSection ? (
            <section aria-labelledby="open-items-heading" className="flex flex-col gap-2">
              <div className="flex items-center gap-2 px-1.5">
                <h2
                  id="open-items-heading"
                  className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase"
                >
                  Still to do
                </h2>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {openItems.length}
                </span>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setActiveId(null)}
              >
                <SortableContext
                  items={openItems.map((item) => item.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="flex flex-col gap-0.5">
                    {openItems.map((item) => (
                      <SortableItemRow
                        key={item.id}
                        item={item}
                        today={today}
                        busy={busyItemId === item.id}
                        onToggle={handleToggle}
                        onEdit={handleEdit}
                        onDelete={handleDeleteItem}
                      />
                    ))}
                  </ul>
                </SortableContext>

                <DragOverlay dropAnimation={null}>
                  {activeItem ? (
                    <div className="poster-shadow flex max-w-full items-center gap-3 rounded-xl border-2 border-ink bg-card px-3 py-2 text-base font-medium">
                      <GripVerticalIcon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="break-words">{activeItem.text}</span>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </section>
          ) : null}

          {filter === 'done' && doneItems.length === 0 ? (
            <ListEmpty
              icon={<CheckCheckIcon className="size-6" />}
              title="Nothing don done yet."
              description="Tick your first item and e go land here."
            />
          ) : null}

          {showDoneSection ? (
            <section aria-labelledby="done-items-heading" className="flex flex-col gap-2">
              <div className="flex items-center gap-2 px-1.5">
                <h2
                  id="done-items-heading"
                  className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase"
                >
                  Done
                </h2>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {doneItems.length}
                </span>
              </div>
              <ul className="flex flex-col gap-0.5">
                {doneItems.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    today={today}
                    busy={busyItemId === item.id}
                    onToggle={handleToggle}
                    onEdit={handleEdit}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      <RenameListDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        currentName={list.name}
        onRename={handleRename}
      />
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        list={list}
        currentUserId={currentUser.id}
        onShare={handleShare}
        onRemove={handleRemoveMember}
      />
      <DeleteListDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        listName={list.name}
        onDelete={handleDeleteList}
      />
    </div>
  )
}
