import { cn } from '../../utils/cn'

export function PageContainer({ children, className }) {
  return (
    <div className={cn('space-y-3 sm:space-y-4', className)}>{children}</div>
  )
}
