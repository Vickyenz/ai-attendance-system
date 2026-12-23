import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-[6px] border px-2 py-1 text-xs font-medium',
  {
    variants: {
      variant: {
        default: 'border-border bg-surface text-text',
        marked: 'border-success bg-success/10 text-success',
        alreadyMarked: 'border-warning bg-warning/10 text-warning',
        danger: 'border-danger bg-danger/10 text-danger-fg',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
