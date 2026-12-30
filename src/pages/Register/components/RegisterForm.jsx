import { useState } from 'react'
import { useAuth } from '../../../auth/AuthContext'
import { validateRegisterStep } from '../../../auth/authValidation'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { cn } from '../../../utils/cn'

const STEPS = [
  { id: 1, label: 'Account', icon: 'fa-solid fa-user-check' },
  { id: 2, label: 'Store Info', icon: 'fa-solid fa-location-dot' },
  { id: 3, label: 'Billing Setup', icon: 'fa-solid fa-qrcode' },
]

const BUSINESS_TYPES = [
  'Kirana / Grocery Store',
  'Supermarket / Mini Mart',
  'Medical / Pharmacy',
  'Clothing / Boutique',
  'Electronics / Mobile Shop',
  'Hardware / Tools Store',
  'Stationery / Book Shop',
  'Bakery / Cafe / Sweets',
  'Footwear Store',
  'Cosmetics / Beauty Shop',
  'Furniture / Home Decor',
  'General Retail Store',
  'Other Business',
]

const INITIAL_FORM = {
  storeName: '',
  ownerName: '',
  mobile: '',
  email: '',
  password: '',
  confirmPassword: '',
  businessType: 'General Retail Store',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  upiId: '',
  upiPayeeName: '',
  whatsappNumber: '',
  billPrefix: 'INV',
  lowStockThreshold: '5',
}

export function RegisterForm({ onSuccess, isMobile = false }) {
  const { registerStore } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    setFormError('')
  }

  const handleNext = () => {
    const stepErrors = validateRegisterStep(step, form)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      return
    }
    setErrors({})
    if (step === 2) {
      setForm((prev) => ({
        ...prev,
        upiPayeeName: prev.upiPayeeName.trim() || prev.storeName.trim(),
        whatsappNumber: prev.whatsappNumber.trim() || prev.mobile.trim(),
      }))
    }
    setStep((prev) => Math.min(3, prev + 1))
  }

  const handleBack = () => {
    setErrors({})
    setFormError('')
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (step < 3) {
      handleNext()
      return
    }

    const stepErrors = validateRegisterStep(3, form)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    try {
      registerStore(form)
      onSuccess?.()
    } catch (err) {
      setFormError(err.message || 'Could not register store. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* 3-Step Progress Indicator */}
      <div className="flex items-center justify-between">
        {STEPS.map((item, idx) => {
          const isCompleted = step > item.id
          const isCurrent = step === item.id
          return (
            <div key={item.id} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => item.id < step && setStep(item.id)}
                className={cn(
                  'flex items-center gap-2',
                  item.id < step ? 'cursor-pointer' : 'cursor-default'
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition',
                    isCompleted
                      ? 'bg-[#0e7a28] text-white'
                      : isCurrent
                        ? 'bg-[#0e7a28] text-white ring-4 ring-[#d9f0dd]'
                        : 'bg-slate-100 text-slate-400'
                  )}
                >
                  {isCompleted ? (
                    <i className="fa-solid fa-check" aria-hidden="true" />
                  ) : (
                    <i className={item.icon} aria-hidden="true" />
                  )}
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    isCurrent || isCompleted ? 'text-slate-900' : 'text-slate-400',
                    isMobile && !isCurrent && 'hidden sm:inline'
                  )}
                >
                  {item.label}
                </span>
              </button>

              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    'mx-2.5 h-0.5 flex-1 rounded-full transition',
                    step > item.id ? 'bg-[#0e7a28]' : 'bg-slate-200'
                  )}
                />
              )}
            </div>
          )
        })}
      </div>

      {formError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm">
          <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {/* Step 1: Store Name + Owner Name + Login Credentials */}
      {step === 1 && (
        <div className="space-y-3.5">
          <Input
            name="storeName"
            label="Store / Business Name"
            placeholder="e.g., Shree Ganesh Enterprises"
            icon="fa-solid fa-store"
            value={form.storeName}
            onChange={(e) => updateField('storeName', e.target.value)}
            error={errors.storeName}
            autoComplete="organization"
            required
          />

          <Input
            name="ownerName"
            label="Owner Full Name"
            placeholder="e.g., Rajesh Sharma"
            icon="fa-regular fa-user"
            value={form.ownerName}
            onChange={(e) => updateField('ownerName', e.target.value)}
            error={errors.ownerName}
            autoComplete="name"
            required
          />

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              name="mobile"
              label="Mobile Number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile"
              icon="fa-solid fa-phone"
              value={form.mobile}
              onChange={(e) =>
                updateField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
              }
              error={errors.mobile}
              autoComplete="tel"
              required
            />
            <Input
              name="email"
              label="Email (Optional)"
              type="email"
              placeholder="owner@store.com"
              icon="fa-regular fa-envelope"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              error={errors.email}
              autoComplete="email"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Input
              name="password"
              label="Create Password"
              type="password"
              placeholder="Min 6 characters"
              icon="fa-solid fa-lock"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              error={errors.password}
              autoComplete="new-password"
              required
            />
            <Input
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              icon="fa-solid fa-shield-halved"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
              autoComplete="new-password"
              required
            />
          </div>
        </div>
      )}

      {/* Step 2: Business Type & Address */}
      {step === 2 && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="businessType"
              className="flex items-center text-[13px] font-bold text-slate-800 sm:text-sm sm:font-semibold"
            >
              Store / Business Type
              <span className="ml-0.5 text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-slate-400">
                <i className="fa-solid fa-briefcase text-[15px]" aria-hidden="true" />
              </span>
              <select
                id="businessType"
                value={form.businessType}
                onChange={(e) => updateField('businessType', e.target.value)}
                className="h-[50px] w-full appearance-none rounded-2xl border border-slate-200 bg-white pl-11 pr-9 text-[14.5px] text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus:border-[#138c30] focus:outline-none focus:ring-2 focus:ring-[#138c30]/15 sm:h-11 sm:rounded-xl sm:text-sm"
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex w-9 items-center justify-center text-slate-400">
                <i className="fa-solid fa-chevron-down text-xs" aria-hidden="true" />
              </span>
            </div>
            {errors.businessType && (
              <p className="flex items-center gap-1 text-xs text-red-600">
                <i className="fa-solid fa-circle-exclamation text-[11px]" aria-hidden="true" />
                <span>{errors.businessType}</span>
              </p>
            )}
          </div>

          <Input
            name="address"
            label="Store Address"
            placeholder="Shop no., street, landmark"
            icon="fa-solid fa-location-dot"
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            error={errors.address}
            required
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Input
              name="city"
              label="City"
              placeholder="e.g., Pune"
              value={form.city}
              onChange={(e) => updateField('city', e.target.value)}
              error={errors.city}
              required
            />
            <Input
              name="state"
              label="State"
              placeholder="e.g., Maharashtra"
              value={form.state}
              onChange={(e) => updateField('state', e.target.value)}
              error={errors.state}
              required
            />
            <div className="col-span-2 sm:col-span-1">
              <Input
                name="pinCode"
                label="PIN Code"
                type="tel"
                inputMode="numeric"
                maxLength={6}
                placeholder="6 digits"
                value={form.pinCode}
                onChange={(e) =>
                  updateField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                error={errors.pinCode}
                required
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Payment & Billing Preferences (All Optional) */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#dceee0] bg-[#eef7ef] p-3.5 text-xs leading-relaxed text-emerald-950">
            <p className="flex items-center gap-2 font-bold text-[#0e7a28]">
              <i className="fa-solid fa-qrcode" aria-hidden="true" />
              UPI QR &amp; Quick Billing Setup (Optional)
            </p>
            <p className="mt-1 text-slate-600">
              Configure how you receive UPI payments and format receipts. You can
              skip or update these anytime in Store Settings.
            </p>
          </div>

          <Input
            name="upiId"
            label="Store UPI ID (Optional)"
            placeholder="e.g., mystore@ybl"
            icon="fa-solid fa-qrcode"
            value={form.upiId}
            onChange={(e) => updateField('upiId', e.target.value.replace(/\s/g, ''))}
            error={errors.upiId}
            hint="Supports PhonePe, Google Pay, Paytm, BHIM UPI IDs."
          />

          <Input
            name="upiPayeeName"
            label="UPI Payee / Display Name (Optional)"
            placeholder="Name shown to customers when scanning"
            icon="fa-regular fa-id-card"
            value={form.upiPayeeName}
            onChange={(e) => updateField('upiPayeeName', e.target.value)}
          />

          <Input
            name="whatsappNumber"
            label="WhatsApp Number for Receipts (Optional)"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit WhatsApp number"
            icon="fa-brands fa-whatsapp"
            value={form.whatsappNumber}
            onChange={(e) =>
              updateField(
                'whatsappNumber',
                e.target.value.replace(/\D/g, '').slice(0, 10)
              )
            }
            error={errors.whatsappNumber}
            hint="Pre-filled from owner mobile for sharing PDF bills."
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              name="billPrefix"
              label="Receipt Prefix"
              placeholder="e.g., INV"
              icon="fa-solid fa-receipt"
              maxLength={8}
              value={form.billPrefix}
              onChange={(e) =>
                updateField(
                  'billPrefix',
                  e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
                )
              }
              error={errors.billPrefix}
              hint="Bills like INV-1001"
            />
            <Input
              name="lowStockThreshold"
              label="Low Stock Alert"
              type="number"
              min={0}
              max={999}
              placeholder="e.g., 5"
              icon="fa-solid fa-bell"
              value={form.lowStockThreshold}
              onChange={(e) => updateField('lowStockThreshold', e.target.value)}
              error={errors.lowStockThreshold}
              hint="Default alert qty"
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        {step > 1 && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            icon="fa-solid fa-arrow-left"
            onClick={handleBack}
            className="shrink-0 rounded-full"
          >
            Back
          </Button>
        )}

        {step < 3 ? (
          <Button
            type="submit"
            fullWidth
            size="lg"
            iconRight="fa-solid fa-arrow-right"
          >
            Continue
          </Button>
        ) : (
          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={submitting}
            icon="fa-solid fa-check"
          >
            Create Store Account
          </Button>
        )}
      </div>
    </form>
  )
}
