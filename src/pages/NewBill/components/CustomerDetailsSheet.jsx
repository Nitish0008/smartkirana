import { useEffect, useState } from 'react'
import { cn } from '../../../utils/cn'

export function isContactPickerSupported() {
  return (
    typeof navigator !== 'undefined' &&
    'contacts' in navigator &&
    typeof navigator.contacts?.select === 'function'
  )
}

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: 'fa-brands fa-whatsapp' },
  { id: 'sms', label: 'SMS Text', icon: 'fa-solid fa-comment-sms' },
  { id: 'none', label: 'Save Only', icon: 'fa-solid fa-receipt' },
]

export function CustomerDetailsSheet({
  open,
  initialCustomer,
  onClose,
  onSkip,
  onConfirm,
  submitLabel = 'Generate Bill & Send',
}) {
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [channel, setChannel] = useState('whatsapp')
  const [error, setError] = useState('')
  const [contactHint, setContactHint] = useState('')

  const canPickContact = isContactPickerSupported()

  useEffect(() => {
    if (!open) return
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
    }
  }, [open])

  useEffect(() => {
    if (open) {
      setName(initialCustomer?.name || '')
      setMobile(initialCustomer?.mobile || '')
      setError('')
      setContactHint('')
      setChannel('whatsapp')
    }
  }, [open, initialCustomer])

  if (!open) return null

  const handlePickContact = async () => {
    setError('')
    setContactHint('')
    if (!canPickContact) {
      setContactHint(
        'Phone contact picker works on Android Chrome / installed PWA (HTTPS). Enter number manually here.'
      )
      return
    }
    try {
      const results = await navigator.contacts.select(['name', 'tel'], {
        multiple: false,
      })
      const contact = results?.[0]
      if (!contact) return
      const pickedName = contact.name?.[0] || ''
      const rawTel = contact.tel?.[0] || ''
      const cleanDigits = rawTel.replace(/\D/g, '').slice(-10)
      if (pickedName) setName(pickedName)
      if (cleanDigits) setMobile(cleanDigits)
      if (!cleanDigits) {
        setContactHint('Selected contact had no 10-digit phone number.')
      }
    } catch {
      setContactHint('Could not open phone contacts. Please type the number manually.')
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10)

    if (!cleanName) {
      setError('Customer name is required (or tap Skip for Walk-in).')
      return
    }
    if (cleanMobile && !/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError('Enter a valid 10-digit mobile number or leave it blank.')
      return
    }
    if ((channel === 'whatsapp' || channel === 'sms') && !cleanMobile) {
      setError(
        `Enter a 10-digit number to send on ${
          channel === 'whatsapp' ? 'WhatsApp' : 'SMS'
        }, or choose "Save Only".`
      )
      return
    }

    setError('')
    onConfirm?.({
      name: cleanName,
      mobile: cleanMobile,
      channel,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="safe-bottom max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-5 pt-3 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Handle Pill */}
        <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf7ed] text-[#0e7a28]">
              <i className="fa-solid fa-user text-lg" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-[17px] font-extrabold leading-tight text-slate-900">
                Customer Details
              </h3>
              <p className="text-xs text-slate-500">
                Add customer details &amp; send bill via WhatsApp or SMS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Close"
          >
            <i className="fa-solid fa-xmark text-sm" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
            <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Customer Name + Phone Contact Picker */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sheetCustomerName"
              className="text-[13px] font-bold text-slate-800"
            >
              Customer Name <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={handlePickContact}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#a8dbb3] bg-[#edf8ef] px-2.5 py-1 text-[11px] font-bold text-[#0e7a28] transition active:scale-95"
            >
              <i className="fa-solid fa-address-book text-[10px]" aria-hidden="true" />
              Pick from Contacts
            </button>
          </div>
          <div className="relative">
            <i
              className="fa-solid fa-user pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              aria-hidden="true"
            />
            <input
              id="sheetCustomerName"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Enter customer name"
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none focus:ring-2 focus:ring-[#0e7a28]/15"
            />
          </div>
          {contactHint && (
            <p className="text-[10.5px] leading-snug text-amber-700">{contactHint}</p>
          )}
        </div>

        {/* Optional Mobile / WhatsApp Number + Info Box */}
        <div className="mt-3.5 space-y-1.5">
          <label
            htmlFor="sheetCustomerMobile"
            className="text-[13px] font-bold text-slate-800"
          >
            Mobile / WhatsApp Number{' '}
            <span className="font-semibold text-slate-400">(Optional)</span>
          </label>
          <div className="flex items-stretch gap-2">
            <div className="relative flex-1">
              <i
                className={cn(
                  'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm',
                  channel === 'sms'
                    ? 'fa-solid fa-comment-sms text-sky-600'
                    : 'fa-brands fa-whatsapp text-[#16a34a]'
                )}
                aria-hidden="true"
              />
              <input
                id="sheetCustomerMobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                  setError('')
                }}
                placeholder="10-digit number"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none focus:ring-2 focus:ring-[#0e7a28]/15"
              />
            </div>

            <div className="hidden w-[124px] items-start gap-1.5 rounded-2xl border border-[#d9efde] bg-[#eff8f1] p-2 text-[10px] leading-tight text-[#0b6f24] min-[370px]:flex">
              <i className="fa-solid fa-circle-info mt-0.5 shrink-0" aria-hidden="true" />
              <span>Bill sends via WhatsApp or SMS text.</span>
            </div>
          </div>
        </div>

        {/* Send Channel Selector: WhatsApp | SMS Text | Save Only */}
        <div className="mt-3.5">
          <p className="mb-1.5 text-[11.5px] font-bold text-slate-600">
            Send Bill Via
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {CHANNELS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setChannel(c.id)
                  setError('')
                }}
                className={cn(
                  'flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-[11.5px] font-bold transition',
                  channel === c.id
                    ? c.id === 'sms'
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : 'border-[#0b7a2a] bg-[#eaf7ed] text-[#0e7a28]'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                )}
              >
                <i className={c.icon} aria-hidden="true" />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Actions matching screenshot: Skip | Generate Bill & Send */}
        <div className="mt-5 grid grid-cols-[108px_1fr] gap-2.5">
          <button
            type="button"
            onClick={() => onSkip?.()}
            className="h-12 cursor-pointer rounded-2xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700 transition hover:bg-slate-200 active:scale-[0.99]"
          >
            Skip
          </button>

          <button
            type="submit"
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0a7a26] to-[#138c30] px-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(12,122,38,0.28)] transition active:scale-[0.99]"
          >
            <i
              className={
                channel === 'whatsapp'
                  ? 'fa-brands fa-whatsapp text-base'
                  : channel === 'sms'
                    ? 'fa-solid fa-comment-sms text-base'
                    : 'fa-solid fa-check'
              }
              aria-hidden="true"
            />
            <span>{channel === 'none' ? 'Save & Generate' : submitLabel}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
