/**
 * Do Am Service Worker — reminder notifications.
 * Stored in /public/sw.js so Next.js serves it from the root scope.
 */

const CACHE = 'doam-sw-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

/**
 * The page sends a list of pending reminders via postMessage.
 * We store them and check on a periodic alarm using setInterval inside the SW.
 */
let reminders = []

self.addEventListener('message', (event) => {
  if (!event.data) return
  if (event.data.type === 'SYNC_REMINDERS') {
    reminders = event.data.reminders ?? []
  }
})

// Check every 30 seconds whether any reminder is due.
setInterval(() => {
  const now = Date.now()
  reminders = reminders.filter((reminder) => {
    const fireAt = new Date(reminder.fireAt).getTime()
    // Fire if we are within 30 seconds past the due time and not already fired.
    if (fireAt <= now && fireAt > now - 30_000) {
      self.registration.showNotification('Do Am reminder', {
        body: reminder.text,
        icon: '/logo-mark.png',
        badge: '/logo-mark.png',
        tag: reminder.id,
        renotify: false,
        data: { listId: reminder.listId },
      })
      return false // remove after firing
    }
    // Keep future reminders, drop very old ones (> 2 minutes past due).
    return fireAt > now - 120_000
  })
}, 30_000)

// Clicking the notification opens the list.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const listId = event.notification.data?.listId
  const url = listId ? `/app/lists/${listId}` : '/app'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((c) => c.url.includes('/app'))
      if (existing) {
        existing.focus()
        existing.navigate(url)
      } else {
        self.clients.openWindow(url)
      }
    }),
  )
})
