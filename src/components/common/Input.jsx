import { useState } from 'react'
import { cn } from '../../utils/cn'

export function Input({
  label,
  error,
  hint,
  icon,
  type = 'text',
  required = false,
  className,
  id,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type
  const inputId = id || props.name

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="flex items-center justify-between text-[13px] font-bold text-slate-800 sm:text-sm sm:font-semibold"
        >
          <span>
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </span>
        </label>
      )}

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-slate-400">
            <i className={`${icon} text-[15px]`} aria-hidden="true" />
          </span>
        )}

        <input
          id={inputId}
          type={inputType}
          className={cn(
            'h-[50px] w-full rounded-2xl border bg-white text-[14.5px] text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition focus:outline-none focus:ring-2 sm:h-11 sm:rounded-xl sm:text-sm',
            icon ? 'pl-11' : 'pl-3.5',
            isPassword ? 'pr-11' : 'pr-3.5',
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-200 focus:border-[#138c30] focus:ring-[#138c30]/15',
            className
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-slate-400 transition hover:text-slate-600"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            <i
              className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-[15px]`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {error ? (
        <p className="flex items-center gap-1 text-xs text-red-600">
          <i className="fa-solid fa-circle-exclamation text-[11px]" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}
