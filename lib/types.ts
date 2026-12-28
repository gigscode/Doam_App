export type Role = 'owner' | 'editor'

export type ItemDto = {
  id: string
  listId: string
  text: string
  done: boolean
  dueDate: string | null
  dueTime: string | null
  sortOrder: number
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export type ListSummary = {
  id: string
  name: string
  role: Role
  isOwner: boolean
  ownerId: string
  ownerName: string
  openCount: number
  doneCount: number
  memberCount: number
  updatedAt: string
}

export type ListMemberDto = {
  userId: string
  name: string
  email: string
  role: Role
}

export type ListDetail = {
  id: string
  name: string
  role: Role
  isOwner: boolean
  owner: { id: string; name: string; email: string }
  members: ListMemberDto[]
  items: ItemDto[]
  createdAt: string
  updatedAt: string
}

export type ListsPayload = { lists: ListSummary[] }
export type ListPayload = { list: ListDetail }
