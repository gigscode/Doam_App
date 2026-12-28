import { AppError } from '@/lib/errors'
import { sortItemsForDisplay } from '@/lib/item-order'
import { createClient } from '@/lib/supabase/server'
import type { ItemDto, ListDetail, ListMemberDto, ListSummary, Role } from '@/lib/types'
import { MAX_MEMBERS, type ItemPatch } from '@/lib/validators'

type SupabaseError = { code?: string | null; message?: string }

const LIST_NOT_FOUND = 'We could not find that list.'
const OWNER_ONLY = 'Only the owner of this list can do that.'
const ITEM_NOT_FOUND = 'We could not find that item.'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isUuid(value: string) {
  return UUID_PATTERN.test(value)
}

function assertListId(listId: string) {
  if (!isUuid(listId)) throw new AppError(404, LIST_NOT_FOUND)
}

function assertItemId(itemId: string) {
  if (!isUuid(itemId)) throw new AppError(404, ITEM_NOT_FOUND)
}

/**
 * The SQL functions raise SQLSTATE values that start with PT followed by the HTTP status
 * (PT404, PT403, ...), so the status comes back in the PostgREST error code.
 */
function toAppError(error: SupabaseError): AppError {
  const code = error.code ?? ''

  if (code.startsWith('PT')) {
    const status = Number(code.slice(2))
    return new AppError(
      Number.isFinite(status) && status >= 400 ? status : 500,
      error.message ?? 'Something went wrong on our side. Try again.',
    )
  }
  if (code === '42501') return new AppError(403, 'You do not have access to that.')
  if (code === 'PGRST301' || code === 'PGRST303') return new AppError(401, 'Log in to continue.')

  console.error('[do-am] Supabase request failed', error)
  return new AppError(500, 'Something went wrong on our side. Try again.')
}

function unwrap<T>(result: { data: T; error: SupabaseError | null }): T {
  if (result.error) throw toAppError(result.error)
  return result.data
}

function iso(value: string): string {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString()
}

type ItemRow = {
  id: string
  list_id?: string
  listId?: string
  text: string
  done: boolean
  due_date?: string | null
  dueDate?: string | null
  due_time?: string | null
  dueTime?: string | null
  sort_order?: number
  sortOrder?: number
  completed_at?: string | null
  completedAt?: string | null
  created_at?: string
  createdAt?: string
  updated_at?: string
  updatedAt?: string
}

type ListRow = {
  id: string
  name: string
  owner_id: string
  created_at: string
  updated_at: string
}

type SummaryRow = {
  id: string
  name: string
  role: Role
  owner_id: string
  owner_name: string
  open_count: number
  done_count: number
  member_count: number
  updated_at: string
}

type DetailRow = {
  id: string
  name: string
  role: Role
  owner: { id: string; name: string; email: string } | null
  members: ListMemberDto[] | null
  items: ItemRow[] | null
  createdAt: string
  updatedAt: string
}

type MemberRpcResult = {
  status: string
  member?: ListMemberDto
  name?: string
}

function toItemDto(row: ItemRow): ItemDto {
  const rawCreatedAt = row.created_at ?? row.createdAt ?? ''
  const rawUpdatedAt = row.updated_at ?? row.updatedAt ?? ''
  const rawCompletedAt = row.completed_at ?? row.completedAt ?? null
  return {
    id: row.id,
    listId: row.list_id ?? row.listId ?? '',
    text: row.text,
    done: row.done,
    dueDate: row.due_date ?? row.dueDate ?? null,
    dueTime: row.due_time ?? row.dueTime ?? null,
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    completedAt: rawCompletedAt ? iso(rawCompletedAt) : null,
    createdAt: iso(rawCreatedAt),
    updatedAt: iso(rawUpdatedAt),
  }
}

export async function getListsForUser(): Promise<ListSummary[]> {
  const supabase = await createClient()
  const rows = unwrap(await supabase.rpc('get_list_summaries')) as SummaryRow[] | null
  if (!rows) return []

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    role: row.role,
    isOwner: row.role === 'owner',
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    openCount: Number(row.open_count ?? 0),
    doneCount: Number(row.done_count ?? 0),
    memberCount: Number(row.member_count ?? 1),
    updatedAt: iso(row.updated_at),
  }))
}

export async function getListDetail(listId: string): Promise<ListDetail | null> {
  if (!isUuid(listId)) return null

  const supabase = await createClient()
  const raw = unwrap(await supabase.rpc('get_list_detail', { p_list_id: listId })) as DetailRow | null
  if (!raw) return null

  const items = (raw.items ?? []).map(toItemDto)
  const members = (raw.members ?? []).map((member) => ({
    userId: member.userId,
    name: member.name,
    email: member.email,
    role: member.role,
  }))

  return {
    id: raw.id,
    name: raw.name,
    role: raw.role,
    isOwner: raw.role === 'owner',
    owner: raw.owner ?? { id: '', name: 'Unknown', email: '' },
    members,
    items: sortItemsForDisplay(items),
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  }
}

export async function createList(name: string): Promise<ListSummary> {
  const supabase = await createClient()
  const row = unwrap(await supabase.rpc('create_list', { p_name: name })) as ListRow
  const profile = unwrap(
    await supabase.from('profiles').select('name').eq('id', row.owner_id).maybeSingle(),
  ) as { name: string } | null

  return {
    id: row.id,
    name: row.name,
    role: 'owner',
    isOwner: true,
    ownerId: row.owner_id,
    ownerName: profile?.name ?? '',
    openCount: 0,
    doneCount: 0,
    memberCount: 1,
    updatedAt: iso(row.updated_at),
  }
}

export async function renameList(listId: string, name: string) {
  assertListId(listId)
  const supabase = await createClient()
  unwrap(await supabase.rpc('rename_list', { p_list_id: listId, p_name: name }))
}

export async function deleteList(listId: string) {
  assertListId(listId)
  const supabase = await createClient()
  unwrap(await supabase.rpc('delete_list', { p_list_id: listId }))
}

export async function addMemberByEmail(listId: string, email: string): Promise<ListMemberDto> {
  assertListId(listId)
  const supabase = await createClient()
  const result = unwrap(
    await supabase.rpc('add_list_member', { p_list_id: listId, p_email: email }),
  ) as MemberRpcResult

  switch (result?.status) {
    case 'ok':
      if (!result.member) break
      return result.member
    case 'unauthenticated':
      throw new AppError(401, 'Log in to continue.')
    case 'forbidden':
      throw new AppError(403, OWNER_ONLY)
    case 'not_found':
      throw new AppError(404, LIST_NOT_FOUND)
    case 'invalid_email':
      throw new AppError(400, 'Enter a valid email address.', 'email')
    case 'no_account':
      throw new AppError(404, 'No Do Am account uses that email yet. Ask them to sign up first.', 'email')
    case 'self':
      throw new AppError(400, 'You already own this list.', 'email')
    case 'conflict':
      throw new AppError(
        409,
        `${(result.name || 'They').split(' ')[0]} already has access to this list.`,
        'email',
      )
    case 'limit':
      throw new AppError(400, `A list can have up to ${MAX_MEMBERS} people.`, 'email')
  }

  throw new AppError(500, 'Something went wrong on our side. Try again.')
}

export async function removeMember(listId: string, targetUserId: string) {
  assertListId(listId)
  if (!isUuid(targetUserId)) {
    throw new AppError(404, 'That person no longer has access to this list.')
  }

  const supabase = await createClient()
  const result = unwrap(
    await supabase.rpc('remove_list_member', { p_list_id: listId, p_user_id: targetUserId }),
  ) as { status?: string } | null

  switch (result?.status) {
    case 'ok':
      return
    case 'unauthenticated':
      throw new AppError(401, 'Log in to continue.')
    case 'forbidden':
      throw new AppError(403, OWNER_ONLY)
    case 'not_found':
      throw new AppError(404, LIST_NOT_FOUND)
    case 'member_missing':
      throw new AppError(404, 'That person no longer has access to this list.')
    case 'owner':
      throw new AppError(400, 'The owner cannot be removed from the list.')
  }

  throw new AppError(500, 'Something went wrong on our side. Try again.')
}

export async function addItem(listId: string, input: { text: string; dueDate?: string | null; dueTime?: string | null }): Promise<ItemDto> {
  assertListId(listId)
  const supabase = await createClient()
  const row = unwrap(
    await supabase.rpc('add_item', {
      p_list_id: listId,
      p_text: input.text,
      p_due_date: input.dueDate ?? null,
      p_due_time: input.dueTime ?? null,
    }),
  ) as ItemRow
  return toItemDto(row)
}

export async function updateItem(listId: string, itemId: string, patch: ItemPatch): Promise<ItemDto> {
  assertListId(listId)
  assertItemId(itemId)

  const rpcPatch: Record<string, unknown> = {}
  if (patch.text !== undefined) rpcPatch.text = patch.text
  if (patch.done !== undefined) rpcPatch.done = patch.done
  if (patch.dueDate !== undefined) rpcPatch.dueDate = patch.dueDate
  if (patch.dueTime !== undefined) rpcPatch.dueTime = patch.dueTime

  const supabase = await createClient()
  const row = unwrap(
    await supabase.rpc('update_item', { p_list_id: listId, p_item_id: itemId, p_patch: rpcPatch }),
  ) as ItemRow
  return toItemDto(row)
}

export async function deleteItem(listId: string, itemId: string) {
  assertListId(listId)
  assertItemId(itemId)
  const supabase = await createClient()
  unwrap(await supabase.rpc('delete_item', { p_list_id: listId, p_item_id: itemId }))
}

export async function reorderItems(listId: string, itemIds: string[]) {
  assertListId(listId)
  const supabase = await createClient()
  unwrap(await supabase.rpc('reorder_items', { p_list_id: listId, p_item_ids: itemIds }))
}

export async function clearCompleted(listId: string): Promise<number> {
  assertListId(listId)
  const supabase = await createClient()
  const deleted = unwrap(await supabase.rpc('clear_completed', { p_list_id: listId }))
  return Number(deleted ?? 0)
}
