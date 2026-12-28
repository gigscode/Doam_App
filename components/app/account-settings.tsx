'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { apiFetch, errorMessage } from '@/lib/client'

type AccountSettingsProps = {
  user: { id: string; name: string; email: string }
}

export function AccountSettings({ user }: AccountSettingsProps) {
  const router = useRouter()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDeleteAccount() {
    setDeleting(true)
    try {
      await apiFetch('/api/account', { method: 'DELETE' })
      setConfirmOpen(false)
      toast.success('Your account has been deleted.')
      window.location.assign('/login')
    } catch (error) {
      setDeleting(false)
      toast.error(errorMessage(error))
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">
          Account
        </p>
        <h1 className="font-display text-4xl leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-5xl">
          Your account
        </h1>
      </header>

      <section className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-5 sm:p-6">
        <h2 className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
          Profile
        </h2>
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-bold text-destructive">Delete account</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This will permanently delete your account, all your lists, and all your items. Lists you
            shared with others will also be gone. This cannot be undone.
          </p>
        </div>
        <Button
          type="button"
          variant="destructive"
          className="w-fit rounded-xl border-2 font-bold"
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2Icon data-icon="inline-start" />
          Delete my account
        </Button>
      </section>

      <Dialog open={confirmOpen} onOpenChange={(open) => !deleting && setConfirmOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-bold tracking-[-0.02em]">
              You sure about this?
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed">
              Everything goes: your account, all your lists, every item. Any list you shared with
              someone will disappear for them too. There is no coming back from this.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => setConfirmOpen(false)}
              disabled={deleting}
            >
              No, keep my account
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-xl border-2 font-bold"
              onClick={() => void handleDeleteAccount()}
              disabled={deleting}
            >
              {deleting ? <Spinner data-icon="inline-start" /> : <Trash2Icon data-icon="inline-start" />}
              {deleting ? 'Deleting...' : 'Yes, delete everything'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
