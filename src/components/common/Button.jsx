import { cn } from '../../utils/cn'

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-white hover:from-[#086920] hover:to-[#0f7a29] active:from-[#06571a] active:to-[#0d6b23] shadow-[0_8px_20px_rgba(12,122,38,0.25)]',
  secondary:
    'bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 active:bg-slate-100',
  ghost: 'text-[#0e7a28] hover:bg-[#eef7ef] active:bg-[#e1f1e3]',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-xs rounded-xl',
  md: 'h-11 px-4 text-sm rounded-2xl',
  lg: 'h-[54px] px-6 text-[15px] sm:h-12 sm:text-sm rounded-full',
}

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  loading = false,
  icon,
  iconRight,
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 font-bold tracking-[0.01em] transition focus:outline-none focus:ring-2 focus:ring-[#138c30]/30 disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
      ) : (
        icon && <i className={icon} aria-hidden="true" />
      )}
      <span>{children}</span>
      {!loading && iconRight && <i className={iconRight} aria-hidden="true" />}
    </button>
  )
}
