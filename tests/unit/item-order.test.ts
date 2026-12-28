import { describe, expect, it } from 'vitest'
import { sortItemsForDisplay } from '@/lib/item-order'
import type { ItemDto } from '@/lib/types'

function item(overrides: Partial<ItemDto> & Pick<ItemDto, 'id'>): ItemDto {
  return {
    listId: 'list-1',
    text: overrides.id,
    done: false,
    dueDate: null,
    dueTime: null,
    sortOrder: 0,
    completedAt: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

describe('sortItemsForDisplay', () => {
  it('keeps open items in manual order', () => {
    const sorted = sortItemsForDisplay([
      item({ id: 'c', sortOrder: 2 }),
      item({ id: 'a', sortOrder: 0 }),
      item({ id: 'b', sortOrder: 1 }),
    ])
    expect(sorted.map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
  })

  it('puts open items before done items and newest completed first', () => {
    const sorted = sortItemsForDisplay([
      item({ id: 'older-done', done: true, completedAt: '2026-12-27T08:00:00.000Z' }),
      item({ id: 'open', done: false, sortOrder: 5 }),
      item({ id: 'newer-done', done: true, completedAt: '2026-12-28T08:00:00.000Z' }),
    ])
    expect(sorted.map((entry) => entry.id)).toEqual(['open', 'newer-done', 'older-done'])
  })

  it('breaks ties by creation time without mutating the input', () => {
    const input = [
      item({ id: 'later', sortOrder: 1, createdAt: '2026-12-02T10:00:00.000Z' }),
      item({ id: 'earlier', sortOrder: 1, createdAt: '2026-12-01T10:00:00.000Z' }),
    ]
    const sorted = sortItemsForDisplay(input)
    expect(sorted.map((entry) => entry.id)).toEqual(['earlier', 'later'])
    expect(input.map((entry) => entry.id)).toEqual(['later', 'earlier'])
  })
})
