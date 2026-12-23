import * as React from 'react'
import { cn } from '../../lib/utils'

export function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'h-10 w-full rounded-[6px] border border-border bg-surface px-3 text-sm text-text outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent-fg',
        className,
      )}
      {...props}
    />
  )
}
