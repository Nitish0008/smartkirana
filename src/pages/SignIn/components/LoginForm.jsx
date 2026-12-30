import { useState } from 'react'
import { useAuth } from '../../../auth/AuthContext'
import { DEMO_STORE_CREDENTIALS } from '../../../auth/auth.service'
import { validateLoginForm } from '../../../auth/authValidation'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { cn } from '../../../utils/cn'

export function LoginForm({ onSuccess, onGoRegister, isMobile = false }) {
  const { login, flashMessage, clearFlash } = useAuth()
  const [method, setMethod] = useState('mobile')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const switchMethod = (nextMethod) => {
    if (nextMethod === method) return
    setMethod(nextMethod)
    setIdentifier('')
    setErrors((prev) => ({ ...prev, identifier: undefined }))
    setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setFormError('')
    const validationErrors = validateLoginForm({ method, identifier, password })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    try {
      login({ method, identifier, password, rememberMe })
      onSuccess?.()
    } catch (err) {
      setFormError(err.message || 'Unable to login. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemoCredentials = () => {
    setIdentifier(
      method === 'mobile'
        ? DEMO_STORE_CREDENTIALS.mobile
        : DEMO_STORE_CREDENTIALS.email
    )
    setPassword(DEMO_STORE_CREDENTIALS.password)
    setErrors({})
    setFormError('')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {flashMessage && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 sm:text-sm">
          <i className="fa-solid fa-circle-check mt-0.5 text-emerald-600" aria-hidden="true" />
          <span className="flex-1">{flashMessage}</span>
          <button
            type="button"
            onClick={clearFlash}
            className="cursor-pointer text-emerald-600 hover:text-emerald-800"
            aria-label="Dismiss message"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      {formError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm">
          <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {/* Segmented Toggle: Mobile vs Email */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/90 p-1">
        <button
          type="button"
          onClick={() => switchMethod('mobile')}
          className={cn(
            'flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border text-[13px] font-semibold transition sm:text-sm',
            method === 'mobile'
              ? 'border-[#9ad0a6] bg-[#ebf7ed] text-[#0e7a28] shadow-[0_1px_2px_rgba(14,122,40,0.08)]'
              : 'border-transparent bg-transparent text-slate-600 hover:text-slate-800'
          )}
        >
          <i className="fa-solid fa-mobile-screen-button text-[14px]" aria-hidden="true" />
          Mobile Number
        </button>
        <button
          type="button"
          onClick={() => switchMethod('email')}
          className={cn(
            'flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border text-[13px] font-semibold transition sm:text-sm',
            method === 'email'
              ? 'border-[#9ad0a6] bg-[#ebf7ed] text-[#0e7a28] shadow-[0_1px_2px_rgba(14,122,40,0.08)]'
              : 'border-transparent bg-transparent text-slate-600 hover:text-slate-800'
          )}
        >
          <i className="fa-regular fa-envelope text-[14px]" aria-hidden="true" />
          Email Address
        </button>
      </div>

      {method === 'mobile' ? (
        <Input
          name="mobile"
          label="Registered Mobile Number"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="Enter 10-digit mobile number"
          icon="fa-solid fa-phone"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 10))
            if (errors.identifier) setErrors((p) => ({ ...p, identifier: undefined }))
          }}
          error={errors.identifier}
          autoComplete="tel"
          required
        />
      ) : (
        <Input
          name="email"
          label="Registered Email Address"
          type="email"
          placeholder="owner@yourstore.com"
          icon="fa-regular fa-envelope"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value)
            if (errors.identifier) setErrors((p) => ({ ...p, identifier: undefined }))
          }}
          error={errors.identifier}
          autoComplete="email"
          required
        />
      )}

      <Input
        name="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        icon="fa-solid fa-lock"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
        }}
        error={errors.password}
        autoComplete="current-password"
        required
      />

      <div className="flex items-center justify-between pt-0.5 text-[13px]">
        <label className="flex cursor-pointer items-center gap-2 text-slate-600 select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-[18px] w-[18px] rounded-[5px] border-slate-300 text-[#0e7a28] accent-[#0e7a28]"
          />
          Keep me signed in
        </label>

        <button
          type="button"
          onClick={() =>
            setFormError(
              'Password reset will connect to OTP/Email verification with the Spring Boot backend.'
            )
          }
          className="cursor-pointer font-bold text-[#0e7a28] hover:text-[#095c1d] hover:underline"
        >
          Forgot password?
        </button>
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitting}
          iconRight="fa-solid fa-arrow-right"
        >
          Sign In to Store
        </Button>
      </div>

      {/* Dev / Design Demo Credentials Helper */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-dashed border-emerald-300/80 bg-[#f3faf4] px-3.5 py-2.5 text-[11.5px]">
        <div className="min-w-0 text-slate-600">
          <p className="font-bold text-[#0e7a28]">
            Demo: {DEMO_STORE_CREDENTIALS.storeName}
          </p>
          <p className="truncate font-mono text-[11px] text-slate-600">
            {method === 'mobile'
              ? DEMO_STORE_CREDENTIALS.mobile
              : DEMO_STORE_CREDENTIALS.email}{' '}
            / {DEMO_STORE_CREDENTIALS.password}
          </p>
        </div>
        <button
          type="button"
          onClick={fillDemoCredentials}
          className="shrink-0 cursor-pointer rounded-lg border border-[#9ad0a6] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0e7a28] shadow-xs transition hover:bg-[#ebf7ed] active:scale-95"
        >
          Auto Fill
        </button>
      </div>

      {isMobile && (
        <>
          {/* Divider with "or" pill */}
          <div className="relative flex items-center justify-center py-1">
            <div className="h-px w-full bg-slate-200/80" />
            <span className="absolute rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-500">
              or
            </span>
          </div>

          {/* Mint Register Your Store Action Card */}
          <button
            type="button"
            onClick={onGoRegister}
            className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-[#dceee0] bg-[#eef7ef] px-4 py-3.5 text-left transition active:scale-[0.99] active:bg-[#e3f2e5]"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center text-[#0e7a28]">
              <i className="fa-solid fa-store text-[22px]" aria-hidden="true" />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0e7a28] text-[9px] text-white ring-2 ring-[#eef7ef]">
                <i className="fa-solid fa-plus" aria-hidden="true" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-600">New store owner?</p>
              <p className="text-[15px] font-bold leading-tight text-[#0e7a28]">
                Register your store
              </p>
            </div>

            <i
              className="fa-solid fa-chevron-right text-sm text-[#0e7a28]"
              aria-hidden="true"
            />
          </button>
        </>
      )}
    </form>
  )
}
