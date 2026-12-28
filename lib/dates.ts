export function todayISO(now: Date = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isOverdue(dueDate: string | null, done: boolean, today: string = todayISO()) {
  if (!today) return false
  return Boolean(dueDate) && !done && (dueDate as string) < today
}

function parts(dueDate: string) {
  const [year, month, day] = dueDate.split('-').map(Number)
  return { year, month, day }
}

export function formatDueDate(dueDate: string, today: string = todayISO()) {
  const { year, month, day } = parts(dueDate)
  if (today && dueDate === today) return 'Due today'
  const date = new Date(year, month - 1, day)
  const sameYear = !today || year === Number(today.slice(0, 4))
  const label = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  }).format(date)
  return `Due ${label}`
}

export function formatOverdueDate(dueDate: string, today: string = todayISO()) {
  const { year, month, day } = parts(dueDate)
  const date = new Date(year, month - 1, day)
  const sameYear = !today || year === Number(today.slice(0, 4))
  const label = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: sameYear ? undefined : 'numeric',
  }).format(date)
  return `Overdue since ${label}`
}

export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const first = words[0][0] ?? ''
  const last = words.length > 1 ? words[words.length - 1][0] ?? '' : ''
  return `${first}${last}`.toUpperCase()
}
