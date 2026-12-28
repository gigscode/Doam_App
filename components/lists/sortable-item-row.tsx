'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ItemRow, type ItemRowProps } from '@/components/lists/item-row'

type SortableItemRowProps = Omit<ItemRowProps, 'dragHandle' | 'dragging' | 'containerRef' | 'style'>

export function SortableItemRow(props: SortableItemRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.item.id })

  return (
    <ItemRow
      {...props}
      dragging={isDragging}
      containerRef={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      dragHandle={{ setActivatorNodeRef, listeners, attributes }}
    />
  )
}
