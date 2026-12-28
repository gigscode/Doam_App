import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PrimaryCta({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size: 'lg' }),
        'poster-shadow h-12 rounded-xl border-2 border-ink bg-cream px-6 text-base font-bold text-ink hover:bg-cream active:translate-x-1 active:translate-y-1 active:shadow-none',
      )}
    >
      {children}
      <ArrowRightIcon className="size-5" aria-hidden="true" />
    </Link>
  )
}
