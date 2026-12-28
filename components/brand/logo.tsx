import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={256}
      height={256}
      aria-hidden="true"
      className={cn('size-11 shrink-0 object-contain', className)}
    />
  )
}

type WordmarkProps = {
  href?: string
  className?: string
  compact?: boolean
  tone?: 'default' | 'ink'
}

export function Wordmark({ href, className, compact = false, tone = 'default' }: WordmarkProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={compact ? 'size-8' : 'size-11'} />
      <span
        className={cn(
          'font-display font-extrabold tracking-[-0.045em]',
          compact ? 'text-2xl' : 'text-3xl',
          tone === 'ink' ? 'text-[color:var(--ink)]' : 'text-foreground',
        )}
      >
        Do Am
      </span>
    </span>
  )

  if (!href) return content

  return (
    <Link
      href={href}
      aria-label="Do Am home"
      className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      {content}
    </Link>
  )
}
