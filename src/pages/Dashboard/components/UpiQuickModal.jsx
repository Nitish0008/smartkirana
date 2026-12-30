import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock'

export function UpiQuickModal({ open, onClose, store }) {
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [viewMode, setViewMode] = useState('AUTO')
  useBodyScrollLock(open)

  const upiId = store?.upiId?.trim() || ''
  const qrImage = store?.upiQrImage || ''
  const payeeName = store?.upiPayeeName || store?.storeName || 'Smart Store'
  const hasBoth = Boolean(upiId && qrImage)
  const hasAny = Boolean(upiId || qrImage)

  useEffect(() => {
    if (!open) return
    if (hasBoth) {
      setViewMode(store?.qrDisplayMode === 'UPLOADED' ? 'UPLOADED' : 'AUTO')
    } else if (qrImage) {
      setViewMode('UPLOADED')
    } else {
      setViewMode('AUTO')
    }
  }, [open, hasBoth, qrImage, store?.qrDisplayMode])

  useEffect(() => {
    if (!open || viewMode !== 'AUTO' || !upiId) {
      setQrDataUrl('')
      return
    }
    const uri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      payeeName
    )}&cu=INR`
    let active = true
    QRCode.toDataURL(uri, {
      width: 240,
      margin: 2,
      color: { dark: '#0b4f1d', light: '#ffffff' },
    })
      .then((url) => active && setQrDataUrl(url))
      .catch(() => active && setQrDataUrl(''))
    return () => {
      active = false
    }
  }, [open, viewMode, upiId, payeeName])

  if (!open) return null

  const copyUpi = async () => {
    if (!upiId) return
    try {
      await navigator.clipboard.writeText(upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="safe-bottom max-h-[88dvh] w-full max-w-sm overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Store UPI QR Payment
            </h3>
            <p className="text-xs text-slate-500">{store?.storeName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        {hasAny ? (
          <div className="mt-4 text-center">
            {hasBoth && (
              <div className="mb-3.5 grid grid-cols-2 gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('AUTO')}
                  className={`cursor-pointer rounded-full py-1.5 text-[11px] font-bold transition ${
                    viewMode === 'AUTO'
                      ? 'bg-[#0b7a2a] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Store UPI QR
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('UPLOADED')}
                  className={`cursor-pointer rounded-full py-1.5 text-[11px] font-bold transition ${
                    viewMode === 'UPLOADED'
                      ? 'bg-[#0b7a2a] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Merchant QR
                </button>
              </div>
            )}

            <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-2xl border-2 border-[#cbe8d1] bg-white p-2 shadow-xs">
              {viewMode === 'UPLOADED' ? (
                <img
                  src={qrImage}
                  alt={`Merchant QR for ${payeeName}`}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR for ${payeeName}`}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : (
                <i className="fa-solid fa-spinner fa-spin text-2xl text-[#0e7a28]" />
              )}
            </div>

            <p className="mt-4 text-sm font-bold text-slate-900">{payeeName}</p>
            {upiId ? (
              <p className="mt-0.5 font-mono text-xs text-slate-600">{upiId}</p>
            ) : (
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                Uploaded Merchant QR Standee
              </p>
            )}

            {upiId && (
              <button
                type="button"
                onClick={copyUpi}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ebf7ed] px-4 py-2.5 text-xs font-bold text-[#0e7a28] transition hover:bg-[#ddf1e1]"
              >
                <i
                  className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'}`}
                  aria-hidden="true"
                />
                {copied ? 'UPI ID Copied!' : 'Copy UPI ID'}
              </button>
            )}
            <p className="mt-2.5 text-[11px] text-slate-400">
              {viewMode === 'AUTO'
                ? 'Exact-amount QR codes also generate automatically in New Bill.'
                : 'Scan using PhonePe, Google Pay, Paytm, BHIM or any UPI app.'}
            </p>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
            <i
              className="fa-solid fa-circle-info mb-2 text-2xl text-amber-600"
              aria-hidden="true"
            />
            <p className="text-sm font-bold text-amber-900">
              No UPI ID or Merchant QR configured
            </p>
            <p className="mt-1 text-xs text-amber-800/90">
              Add your store UPI ID or upload a merchant QR photo in Store
              Settings → UPI &amp; Billing.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
