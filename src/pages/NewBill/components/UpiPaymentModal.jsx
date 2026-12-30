import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { formatINR } from '../../../data/dashboardMockData'
import { processMerchantQrFile } from '../../../utils/qrImage'

const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/

export function UpiPaymentModal({
  open,
  onClose,
  store,
  amount,
  billNumber,
  billPrefix = 'INV',
  onSaveUpi,
  onConfirmPaid,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [upiRef, setUpiRef] = useState('')
  const [copied, setCopied] = useState(false)
  const [viewMode, setViewMode] = useState('AUTO')

  // Inline setup if store owner hasn't configured UPI ID or Merchant QR yet
  const [setupUpi, setSetupUpi] = useState('')
  const [setupPayee, setSetupPayee] = useState(store?.storeName || '')
  const [setupError, setSetupError] = useState('')
  const [uploadingQr, setUploadingQr] = useState(false)

  const activeUpiId = store?.upiId?.trim() || ''
  const activeQrImage = store?.upiQrImage || ''
  const activePayee = (store?.upiPayeeName || store?.storeName || 'Smart Store').trim()
  const hasBoth = Boolean(activeUpiId && activeQrImage)
  const hasAny = Boolean(activeUpiId || activeQrImage)

  useEffect(() => {
    if (!open) return
    if (hasBoth) {
      setViewMode(store?.qrDisplayMode === 'UPLOADED' ? 'UPLOADED' : 'AUTO')
    } else if (activeQrImage) {
      setViewMode('UPLOADED')
    } else {
      setViewMode('AUTO')
    }
    setSetupError('')
  }, [open, hasBoth, activeQrImage, store?.qrDisplayMode])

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
    if (!open || viewMode !== 'AUTO' || !activeUpiId || !amount || amount <= 0) {
      setQrDataUrl('')
      return
    }
    const upiUri = `upi://pay?pa=${encodeURIComponent(activeUpiId)}&pn=${encodeURIComponent(
      activePayee
    )}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(
      `${billPrefix}-${billNumber}`
    )}`

    let active = true
    QRCode.toDataURL(upiUri, {
      width: 260,
      margin: 2,
      color: { dark: '#0b4f1d', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => {
      active = false
    }
  }, [open, viewMode, activeUpiId, activePayee, amount, billNumber, billPrefix])

  if (!open) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeUpiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleSaveSetup = (e) => {
    e.preventDefault()
    if (!UPI_REGEX.test(setupUpi.trim())) {
      setSetupError('Enter a valid UPI ID (example: mystore@ybl)')
      return
    }
    setSetupError('')
    onSaveUpi?.({
      upiId: setupUpi.trim(),
      upiPayeeName: setupPayee.trim(),
      qrDisplayMode: 'AUTO',
    })
  }

  const handleSetupQrUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingQr(true)
    setSetupError('')
    try {
      const dataUrl = await processMerchantQrFile(file)
      onSaveUpi?.({
        upiQrImage: dataUrl,
        qrDisplayMode: 'UPLOADED',
      })
    } catch (err) {
      setSetupError(err.message)
    } finally {
      setUploadingQr(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/60 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="safe-bottom max-h-[88dvh] w-full max-w-sm overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              UPI QR Payment
            </h3>
            <p className="text-xs text-slate-500">
              {store?.storeName} · {billPrefix}-{billNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-600"
            aria-label="Close QR modal"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        {!hasAny ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-bold">Setup Your Store Payment QR</p>
              <p className="mt-0.5 text-amber-800/90">
                Enter your UPI ID for exact-amount QRs, or upload your
                PhonePe / GPay / Paytm merchant QR image.
              </p>
            </div>

            <form onSubmit={handleSaveSetup} className="space-y-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Store UPI ID
                </label>
                <input
                  type="text"
                  value={setupUpi}
                  onChange={(e) => {
                    setSetupUpi(e.target.value.replace(/\s/g, ''))
                    setSetupError('')
                  }}
                  placeholder="e.g., mystore@ybl"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Payee / Display Name
                </label>
                <input
                  type="text"
                  value={setupPayee}
                  onChange={(e) => setSetupPayee(e.target.value)}
                  placeholder="Shown in customer UPI app"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>

              {setupError && <p className="text-[11px] font-medium text-rose-600">{setupError}</p>}

              <button
                type="submit"
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0b7a2a] text-sm font-bold text-white shadow-sm"
              >
                <i className="fa-solid fa-qrcode" aria-hidden="true" />
                Save UPI &amp; Generate QR
              </button>
            </form>

            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              <span>or</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#b9e2c3] bg-[#f2faf3] text-xs font-bold text-[#0e7a28] transition hover:bg-[#e6f6ea]">
              <i
                className={`fa-solid ${uploadingQr ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`}
                aria-hidden="true"
              />
              {uploadingQr ? 'Processing QR...' : 'Upload Merchant QR Image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleSetupQrUpload}
                disabled={uploadingQr}
              />
            </label>
          </div>
        ) : (
          <div className="mt-4 text-center">
            {hasBoth && (
              <div className="mb-3 grid grid-cols-2 gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('AUTO')}
                  className={`cursor-pointer rounded-full py-1.5 text-[11px] font-bold transition ${
                    viewMode === 'AUTO'
                      ? 'bg-[#0b7a2a] text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Exact Amount QR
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

            <div className="rounded-2xl border border-[#dceee0] bg-[#f2faf3] px-4 py-2.5">
              <p className="text-[11px] font-semibold text-slate-500">
                {viewMode === 'AUTO' ? 'Exact Amount to Pay' : 'Amount to Enter in UPI App'}
              </p>
              <p className="text-2xl font-extrabold text-[#0b6f24]">
                {formatINR(amount)}
              </p>
            </div>

            <div className="mx-auto mt-3.5 flex h-[228px] w-[228px] items-center justify-center rounded-2xl border-2 border-[#cbe8d1] bg-white p-2 shadow-xs">
              {viewMode === 'UPLOADED' ? (
                <img
                  src={activeQrImage}
                  alt={`Merchant QR for ${activePayee}`}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code for ${activePayee}`}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : (
                <i className="fa-solid fa-spinner fa-spin text-2xl text-[#0e7a28]" />
              )}
            </div>

            <p className="mt-3 text-sm font-extrabold text-slate-900">
              {activePayee}
            </p>
            {activeUpiId ? (
              <div className="mt-0.5 flex items-center justify-center gap-2">
                <span className="font-mono text-xs text-slate-600">{activeUpiId}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="cursor-pointer rounded-md bg-[#ebf7ed] px-2 py-0.5 text-[10.5px] font-bold text-[#0e7a28]"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            ) : (
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                Uploaded Merchant QR Standee
              </p>
            )}

            <p className="mt-2 text-[10.5px] text-slate-400">
              Scan using PhonePe, Google Pay, Paytm, BHIM or any UPI app
            </p>

            {/* Optional UTR / Reference input */}
            <div className="mt-3 text-left">
              <input
                type="text"
                value={upiRef}
                onChange={(e) => setUpiRef(e.target.value)}
                placeholder="UPI Ref / UTR Number (Optional)"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => onConfirmPaid?.(upiRef.trim())}
              className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(12,122,38,0.28)] active:scale-[0.99]"
            >
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              Payment Received &amp; Generate Bill
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
