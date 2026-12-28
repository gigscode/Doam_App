# Do Am

**Small lists, finished things.**

Do Am is a shared to-do list with a bold Lagos street-sign look. You sign up with email and a
password, put down the one thing you must not forget, tick it off, and move to the next. Lists can
be shared with other Do Am accounts so everyone stops asking "you don buy am?" on WhatsApp.

Accounts and data live in **Supabase** (Postgres + Supabase Auth). The app talks to Supabase
through `@supabase/ssr` with the signed-in user's session, so every read and write is authorized by
Postgres Row Level Security and the SQL functions in `supabase/schema.sql`.

## Supabase setup

1. Add two environment variables to this project (`.env.local` locally, or the project's Vars):

   | Variable | Where to find it |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings → API → Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings → API → anon/public key |

2. Run [`supabase/schema.sql`](./supabase/schema.sql) once in that project's SQL editor. It creates
   the tables, the profile trigger, the read policies, the write functions and their grants. It is
   idempotent, so running it again is safe.

3. Start the app and create an account:

   ```bash
   pnpm install
   pnpm dev
   ```

Supabase confirms new email addresses by default: after sign-up, open the link in the inbox to
finish, then log in. Until the two variables are present, the login and sign-up screens show a
short setup notice instead of failing silently.

In v0 previews, `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` is set automatically and used as the
`emailRedirectTo` / `redirectTo` target so confirmation and reset emails come back to the app's
`/auth/callback` route.

### First-run flow

1. Create an account with a name, email and a password of at least 8 characters.
2. Confirm the email, log in.
3. On the empty dashboard, name your first list (for example "Today") and press Enter.
4. The list opens with the add-item box focused. Add "Buy fuel for the generator".
5. The yellow **Next thing** card appears with a **Done am** button. Tick it off.
6. Tick the last open item and the green **You don finish this list** panel takes over.

## What is included

- **Accounts** — Supabase Auth email + password sessions stored in cookies and refreshed by
  `proxy.ts` on every request. Sign-up, email confirmation, log-in, log-out, protected pages, a
  server-side session check on every API route, and a full account deletion screen (Settings gear
  in the sidebar) that permanently removes all data via the Supabase Admin API.
- **Password reset** — a recovery email from Supabase lands on `/auth/callback`, which exchanges the
  code, detects the recovery session and routes to `/reset-password`. Saving a new password signs
  every device out.
- **Lists** — create, rename, delete (owner only), with a dashboard of list cards and a sidebar on
  desktop / drawer on mobile.
- **Items** — add with an optional due date, inline edit, tick done, reopen, delete. Filters for All,
  Open and Done, a "Clear done" action, and a big **Next thing** card for the first open item.
- **Due dates** — "Due today", "Due 30 Dec" and "Overdue since 24 Dec" labels, always computed from
  the viewer's local calendar date, never from the server clock.
- **Drag to reorder** — pointer, touch and keyboard (focus the handle, `Space` to pick up, arrow keys
  to move, `Space` to drop, `Escape` to cancel). Order is saved per list and refetched through SWR.
- **Sharing** — the owner invites another registered account by email. Editors can add, tick and
  edit items; only the owner can rename, share, remove people or delete the list. Removed members
  lose access on their next request.
- **Look and feel** — palette and mark taken from the Do Am logo: golden `#fcc006`, espresso ink
  `#2a1e0c`, cream `#fcf6de`. Hard offset shadows, Bricolage Grotesque for display and DM Sans for
  body text. Light and dark themes (toggle in the sidebar / header), a system-preference default,
  visible focus rings, labelled landmarks, and a reduced-motion fallback.
- **Security headers** — nosniff, strict referrer policy, HSTS, `SAMEORIGIN` framing, permissions
  policy, and a report-only CSP starter in `next.config.mjs` whose `connect-src` already allows
  Supabase.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Next.js dev server on port 3000 |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build (`next start`) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test:unit` | Vitest unit tests for validators, date labels and item ordering |
| `pnpm check` | `typecheck` + `test:unit` |

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn/ui (Base UI primitives), next-themes, lucide icons |
| Auth | Supabase Auth — email/password, cookie sessions via `@supabase/ssr`, session refresh in `proxy.ts` |
| Data | Supabase Postgres — RLS for reads, `security definer` RPC functions for writes |
| Client data | SWR (fallback data from server components, optimistic item ticks and reorders) |
| Drag & drop | `@dnd-kit/core` + `@dnd-kit/sortable` |
| Validation | Zod 4 (shared between forms and route handlers) |
| Feedback | Sonner toasts |
| Tests | Vitest |

### Data model

Defined in [`supabase/schema.sql`](./supabase/schema.sql):

- `profiles` — mirrors `auth.users` (`id`, `name`, `email`). Filled by the `handle_new_user`
  trigger on sign-up and backfilled on first run.
- `todo_list` — `id`, `name`, `owner_id` → `profiles`, timestamps.
- `list_member` — `(list_id, user_id)` primary key, `role` of `owner` or `editor`.
- `todo_item` — `list_id`, `text`, `done`, `due_date` (`date`), `sort_order`, `completed_at`,
  `created_by`, timestamps.

### Read and write paths

- **Reads** use the anon key with the caller's session: `get_list_summaries()` and
  `get_list_detail(id)` for the screens, plus RLS-protected `select` policies on all four tables.
  A list, its members and its items are only visible to members of that list; a profile is only
  visible to its owner and people who share a list with them.
- **Writes** never touch tables directly. They call the `security definer` functions
  (`create_list`, `rename_list`, `delete_list`, `add_list_member`, `remove_list_member`, `add_item`,
  `update_item`, `delete_item`, `reorder_items`, `clear_completed`), each of which pins
  `search_path = ''`, verifies `auth.uid()` and the caller's role, locks the list row where order
  matters, and raises `PT<status>` SQLSTATEs that the server maps back to HTTP errors.
- `anon` and `authenticated` get `select` only on the tables; there are no insert/update/delete
  policies, so a leaked session cannot write outside those functions.

## How authorization is enforced

- Every API route resolves the Supabase user from cookies and returns `401` when missing.
- All list reads and writes go through `lib/data/lists.ts`, which calls the SQL functions above.
  Non-members get `404` for private lists (no existence leak); editors get `403` on owner-only
  actions.
- Items are always addressed by both `listId` and `itemId`, so an id from another list cannot be
  edited by guessing it.
- Reorders must contain a permutation of the current open item ids, otherwise `409` tells the client
  to refresh.
- Cookie-authenticated mutations check the `Origin` header against the app's own origins.
- Input validation: Zod schemas, 60-char list names, 200-char items, 8–128 char passwords, JSON
  content type required, bodies over 20 KB rejected. Supabase Auth rate-limits sign-up, login and
  reset emails.

## Environment variables

| Variable | Why set it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. Required. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key. Required. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key. Required for account deletion. Find it in Supabase → Settings → API. Never expose this in the browser. |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` | Set by v0 in previews. Auth emails redirect here and v0 forwards to `/auth/callback`. Falls back to `<origin>/auth/callback`. |

## Known limits

- Two users editing the same list do not get live push updates; SWR revalidates on focus and
  navigation, or when they reload.
- Sharing needs the other person to have a confirmed Do Am account already; there is no email invite
  link for people who have not signed up yet.
- The owner cannot leave their own list. To remove a list you no longer want, delete it.
- The CSP is shipped in report-only mode as a starter; tighten `script-src` with nonces before
  switching it to enforcing.
- Email confirmation and password reset delivery use Supabase's built-in SMTP, which is rate-limited
  and only reaches addresses you control until custom SMTP is configured in Supabase.

## Project map

```
app/
  (auth)/            login, signup, forgot-password, reset-password
  (app)/app/         guarded shell, dashboard, /app/lists/[id]
  auth/callback/     Supabase code exchange (email confirmation, password recovery)
  api/               lists, items, members
components/
  app/               app shell, sidebar, create-list dialog
  auth/              auth shell, forms, setup notice
  lists/             dashboard, list view, rows, due chips, dialogs
  brand/             Do Am wordmark and logo mark
lib/
  supabase/          config, browser client, server client, proxy session refresh
  data/lists.ts      all list/item/member operations
  session.ts         session lookup for server components and routes
  validators.ts      shared Zod schemas
proxy.ts             Next.js 16 request proxy (session refresh)
supabase/schema.sql  tables, RLS policies, write functions, grants
tests/
  unit/              pure logic
```
