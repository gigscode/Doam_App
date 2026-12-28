'use client'

import { useRef, useState, type FormEvent } from 'react'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ApiError, errorMessage } from '@/lib/client'
import { isImeEnter } from '@/lib/keyboard'
import { dueDateSchema, dueTimeSchema, itemTextSchema } from '@/lib/validators'

type AddItemFormProps = {
  onAdd: (text: string, dueDate: string | null, dueTime: string | null) => Promise<void>
  autoFocus?: boolean
}

type FieldErrors = { text?: string; dueDate?: string; dueTime?: string }

export function AddItemForm({ onAdd, autoFocus = false }: AddItemFormProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsedText = itemTextSchema.safeParse(text)
    if (!parsedText.success) {
      setFieldErrors({ text: parsedText.error.issues[0]?.message ?? 'Write what you want to do.' })
      return
    }

    const parsedDue = dueDateSchema.safeParse(dueDate === '' ? null : dueDate)
    if (!parsedDue.success) {
      setFieldErrors({ dueDate: parsedDue.error.issues[0]?.message ?? 'Pick a valid due date.' })
      return
    }

    const parsedTime = dueTimeSchema.safeParse(dueTime === '' ? null : dueTime)
    if (!parsedTime.success) {
      setFieldErrors({ dueTime: parsedTime.error.issues[0]?.message ?? 'Pick a valid time.' })
      return
    }

    // Time without a date makes no sense
    if (parsedTime.data && !parsedDue.data) {
      setFieldErrors({ dueDate: 'Pick a date too so the reminder knows when to fire.' })
      return
    }

    setFieldErrors({})
    setPending(true)

    try {
      await onAdd(parsedText.data, parsedDue.data, parsedTime.data)
      setText('')
      setDueDate('')
      setDueTime('')
      inputRef.current?.focus()
    } catch (error) {
      if (error instanceof ApiError && error.field === 'text') {
        setFieldErrors({ text: error.message })
      } else if (error instanceof ApiError && error.field === 'dueDate') {
        setFieldErrors({ dueDate: error.message })
      } else {
        setFormError(errorMessage(error))
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border-2 border-border bg-card p-4 text-card-foreground sm:p-5"
    >
      <div className="flex flex-col gap-3">
        {/* Row 1: text + date + submit */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field className="flex-1" data-invalid={Boolean(fieldErrors.text) || undefined}>
            <FieldLabel htmlFor="add-item-text" className="text-sm font-semibold">
              What needs doing?
            </FieldLabel>
            <Input
              ref={inputRef}
              id="add-item-text"
              name="text"
              autoComplete="off"
              placeholder="e.g. Buy fuel for the generator"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (isImeEnter(event)) event.preventDefault()
              }}
              aria-invalid={Boolean(fieldErrors.text)}
              aria-describedby={fieldErrors.text ? 'add-item-text-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
              autoFocus={autoFocus}
            />
            {fieldErrors.text ? (
              <p id="add-item-text-error" role="alert" className="text-sm font-medium text-destructive">
                {fieldErrors.text}
              </p>
            ) : null}
          </Field>

          <Field className="sm:w-44" data-invalid={Boolean(fieldErrors.dueDate) || undefined}>
            <FieldLabel htmlFor="add-item-due" className="text-sm font-semibold">
              Due date (optional)
            </FieldLabel>
            <Input
              id="add-item-due"
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(event) => {
                setDueDate(event.target.value)
                if (!event.target.value) setDueTime('')
              }}
              aria-invalid={Boolean(fieldErrors.dueDate)}
              aria-describedby={fieldErrors.dueDate ? 'add-item-due-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            {fieldErrors.dueDate ? (
              <p id="add-item-due-error" role="alert" className="text-sm font-medium text-destructive">
                {fieldErrors.dueDate}
              </p>
            ) : null}
          </Field>

          <Button
            type="submit"
            disabled={pending}
            className="h-11 w-full shrink-0 rounded-xl border-2 border-ink px-5 font-bold sm:mt-7 sm:w-auto"
          >
            {pending ? <Spinner data-icon="inline-start" /> : <PlusIcon data-icon="inline-start" />}
            {pending ? 'Adding...' : 'Add item'}
          </Button>
        </div>

        {/* Row 2: time picker — only visible after a date is selected */}
        {dueDate ? (
          <Field className="max-w-xs" data-invalid={Boolean(fieldErrors.dueTime) || undefined}>
            <FieldLabel htmlFor="add-item-time" className="text-sm font-semibold">
              Reminder time (optional)
            </FieldLabel>
            <Input
              id="add-item-time"
              name="dueTime"
              type="time"
              value={dueTime}
              onChange={(event) => setDueTime(event.target.value)}
              aria-invalid={Boolean(fieldErrors.dueTime)}
              aria-describedby={fieldErrors.dueTime ? 'add-item-time-error' : undefined}
              className="h-11 rounded-xl px-3 text-base md:text-base"
            />
            {fieldErrors.dueTime ? (
              <p id="add-item-time-error" role="alert" className="text-sm font-medium text-destructive">
                {fieldErrors.dueTime}
              </p>
            ) : null}
          </Field>
        ) : null}

        {formError ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {formError}
          </p>
        ) : null}
      </div>
    </form>
  )
}
