import { describe, expect, it } from 'vitest'
import {
  formatDueDate,
  formatOverdueDate,
  initials,
  isOverdue,
  todayISO,
} from '@/lib/dates'

describe('todayISO', () => {
  it('formats the local calendar date as YYYY-MM-DD', () => {
    expect(todayISO(new Date(2026, 11, 28, 23, 59))).toBe('2026-12-28')
    expect(todayISO(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })
})

describe('isOverdue', () => {
  const today = '2026-12-28'

  it('flags open items with a past due date', () => {
    expect(isOverdue('2026-12-27', false, today)).toBe(true)
  })

  it('does not flag today, future, done, or undated items', () => {
    expect(isOverdue('2026-12-28', false, today)).toBe(false)
    expect(isOverdue('2026-12-29', false, today)).toBe(false)
    expect(isOverdue('2026-12-27', true, today)).toBe(false)
    expect(isOverdue(null, false, today)).toBe(false)
  })

  it('waits for the client date snapshot', () => {
    expect(isOverdue('2026-12-27', false, '')).toBe(false)
  })
})

describe('date labels', () => {
  const today = '2026-12-28'

  it('says Due today for today', () => {
    expect(formatDueDate('2026-12-28', today)).toBe('Due today')
  })

  it('omits the year within the same year and includes it otherwise', () => {
    expect(formatDueDate('2026-12-30', today)).toBe('Due 30 Dec')
    expect(formatDueDate('2027-01-05', today)).toBe('Due 5 Jan 2027')
    expect(formatDueDate('2026-12-30', '')).toBe('Due 30 Dec')
  })

  it('labels overdue dates', () => {
    expect(formatOverdueDate('2026-12-24', today)).toBe('Overdue since 24 Dec')
    expect(formatOverdueDate('2025-12-24', today)).toBe('Overdue since 24 Dec 2025')
  })
})

describe('initials', () => {
  it('uses first and last name initials', () => {
    expect(initials('Ada Obi')).toBe('AO')
    expect(initials('Chidi')).toBe('C')
    expect(initials('  ')).toBe('?')
  })
})
