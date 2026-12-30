import { cn } from '../../utils/cn'

const TONES = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
  slate: 'bg-slate-100 text-slate-700 border-slate-200/70',
  red: 'bg-red-50 text-red-700 border-red-200/70',
}

export function Badge({ children, tone = 'green', icon, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        TONES[tone],
        className
      )}
    >
      {icon && <i className={`${icon} text-[11px]`} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  )
}
