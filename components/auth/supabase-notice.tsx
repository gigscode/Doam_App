import { PlugZapIcon } from 'lucide-react'

export function SupabaseNotice() {
  return (
    <div
      role="status"
      className="flex flex-col gap-2 rounded-xl border-2 border-ink bg-accent px-4 py-3 text-sm leading-relaxed text-accent-foreground"
    >
      <p className="flex items-center gap-2 font-bold">
        <PlugZapIcon className="size-4 shrink-0" aria-hidden="true" />
        Supabase no connect yet
      </p>
      <p>
        Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
        <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to this project, then
        run <code className="font-mono text-xs">supabase/schema.sql</code> in your Supabase project.
        Sign-up and lists switch on once that is in place.
      </p>
    </div>
  )
}
