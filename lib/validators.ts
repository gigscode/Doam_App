import { z } from 'zod'

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128
export const MAX_LIST_NAME = 60
export const MAX_ITEM_TEXT = 200
export const MAX_MEMBERS = 20

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isRealDateString(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .max(254, 'That email address is too long.')
  .refine((value) => EMAIL_PATTERN.test(value), 'Enter a valid email address.')
  .transform((value) => value.toLowerCase())

export const passwordSchema = z
  .string()
  .min(1, 'Enter a password.')
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .max(MAX_PASSWORD_LENGTH, `Keep your password under ${MAX_PASSWORD_LENGTH} characters.`)

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tell us what to call you.')
    .min(2, 'Your name needs at least 2 characters.')
    .max(60, 'Keep your name under 60 characters.'),
  email: emailSchema,
  password: passwordSchema,
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.').max(MAX_PASSWORD_LENGTH, 'That password is too long.'),
})

export const listNameSchema = z
  .string()
  .trim()
  .min(1, 'Give your list a name.')
  .max(MAX_LIST_NAME, `Keep the list name under ${MAX_LIST_NAME} characters.`)

export const itemTextSchema = z
  .string()
  .trim()
  .min(1, 'Write what you want to do.')
  .max(MAX_ITEM_TEXT, `Keep it under ${MAX_ITEM_TEXT} characters.`)

export const dueDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a valid due date.')
  .refine(isRealDateString, 'Pick a valid due date.')
  .nullable()

export const dueTimeSchema = z
  .string()
  .trim()
  .regex(/^\d{2}:\d{2}$/, 'Pick a valid time (HH:MM).')
  .nullable()

export const createListSchema = z.object({ name: listNameSchema })
export const renameListSchema = z.object({ name: listNameSchema })

export const createItemSchema = z.object({
  text: itemTextSchema,
  dueDate: dueDateSchema.optional(),
  dueTime: dueTimeSchema.optional(),
})

export const updateItemSchema = z
  .object({
    text: itemTextSchema.optional(),
    done: z.boolean().optional(),
    dueDate: dueDateSchema.optional(),
    dueTime: dueTimeSchema.optional(),
  })
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: 'Nothing to update.',
  })

export const reorderItemsSchema = z
  .object({
    itemIds: z
      .array(z.string().min(1))
      .max(500, 'Too many items to reorder at once.')
      .refine((ids) => new Set(ids).size === ids.length, 'Each item can only appear once.'),
  })

export const shareListSchema = z.object({ email: emailSchema })

export type ItemPatch = z.infer<typeof updateItemSchema>
