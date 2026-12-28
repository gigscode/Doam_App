import { describe, expect, it } from 'vitest'
import {
  MAX_ITEM_TEXT,
  MAX_LIST_NAME,
  dueDateSchema,
  emailSchema,
  isRealDateString,
  itemTextSchema,
  listNameSchema,
  passwordSchema,
  reorderItemsSchema,
  updateItemSchema,
} from '@/lib/validators'

describe('isRealDateString', () => {
  it('accepts real calendar dates and leap days', () => {
    expect(isRealDateString('2026-12-28')).toBe(true)
    expect(isRealDateString('2028-02-29')).toBe(true)
  })

  it('rejects impossible dates and bad shapes', () => {
    expect(isRealDateString('2026-02-29')).toBe(false)
    expect(isRealDateString('2026-02-31')).toBe(false)
    expect(isRealDateString('2026-13-01')).toBe(false)
    expect(isRealDateString('28-12-2026')).toBe(false)
    expect(isRealDateString('')).toBe(false)
  })
})

describe('list names', () => {
  it('trims surrounding whitespace', () => {
    expect(listNameSchema.parse('  Market run  ')).toBe('Market run')
  })

  it('rejects empty and overlong names', () => {
    expect(listNameSchema.safeParse('   ').success).toBe(false)
    expect(listNameSchema.safeParse('a'.repeat(MAX_LIST_NAME + 1)).success).toBe(false)
  })
})

describe('items', () => {
  it('trims item text and rejects empty or overlong text', () => {
    expect(itemTextSchema.parse('  Buy pepper ')).toBe('Buy pepper')
    expect(itemTextSchema.safeParse('   ').success).toBe(false)
    expect(itemTextSchema.safeParse('a'.repeat(MAX_ITEM_TEXT + 1)).success).toBe(false)
  })

  it('accepts a real due date or null', () => {
    expect(dueDateSchema.parse('2026-12-30')).toBe('2026-12-30')
    expect(dueDateSchema.parse(null)).toBeNull()
    expect(dueDateSchema.safeParse('2026-02-31').success).toBe(false)
    expect(dueDateSchema.safeParse('tomorrow').success).toBe(false)
  })

  it('requires at least one field in an update', () => {
    expect(updateItemSchema.safeParse({}).success).toBe(false)
    expect(updateItemSchema.safeParse({ done: true }).success).toBe(true)
    expect(updateItemSchema.safeParse({ dueDate: null }).success).toBe(true)
  })

  it('rejects duplicate ids when reordering', () => {
    expect(reorderItemsSchema.safeParse({ itemIds: ['a', 'b'] }).success).toBe(true)
    expect(reorderItemsSchema.safeParse({ itemIds: ['a', 'a'] }).success).toBe(false)
  })
})

describe('auth fields', () => {
  it('normalizes emails to lowercase', () => {
    expect(emailSchema.parse('  Ada@Example.COM ')).toBe('ada@example.com')
    expect(emailSchema.safeParse('not-an-email').success).toBe(false)
    expect(emailSchema.safeParse('').success).toBe(false)
  })

  it('requires at least eight password characters', () => {
    expect(passwordSchema.safeParse('short').success).toBe(false)
    expect(passwordSchema.safeParse('password123').success).toBe(true)
  })
})
