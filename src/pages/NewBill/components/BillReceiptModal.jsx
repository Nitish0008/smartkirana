import { useEffect } from 'react'
import { formatINR } from '../../../data/dashboardMockData'
import { cn } from '../../../utils/cn'
import { formatQty, roundMoney } from '../../../utils/quantity'

const STATUS_STYLES = {
  PAID: 'bg-[#e6f6ea] text-[#0e7a28]',
  PARTIAL: 'bg-sky-50 text-sky-700',
  CREDIT: 'bg-amber-50 text-amber-700',
}

export function buildBillMessageText(bill, store, billPrefix = 'INV') {
  const lines = [
    `*${store?.storeName || 'Smart Store'}*`,
    `Receipt: ${billPrefix}-${bill.id}`,
    `Date: ${bill.date}, ${bill.time}`,
    `Customer: ${bill.customer}`,
    `------------------------`,
    ...bill.items.map(
      (i) =>
        `${i.name} (${formatQty(i.qty, i.unit || 'pcs')}) = ₹${roundMoney(
          i.qty * i.rate
        )}`
    ),
    `------------------------`,
    bill.discount > 0 ? `Discount: -₹${bill.discount}` : null,
    `Total: ₹${bill.total}`,
    `Paid: ₹${bill.paid} (${bill.mode})`,
    bill.due > 0 ? `Due Balance: ₹${bill.due}` : null,
    bill.upiRef ? `UPI Ref: ${bill.upiRef}` : null,
    `Status: ${bill.status}`,
    `\nThank you! Visit again.`,
  ].filter(Boolean)

  return lines.join('\n')
}

export function buildWhatsAppBillUrl(bill, store, billPrefix = 'INV') {
  const phone = bill.mobile?.replace(/\D/g, '').slice(-10)
  const base = phone ? `https://wa.me/91${phone}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(buildBillMessageText(bill, store, billPrefix))}`
}

export function buildSmsBillUrl(bill, store, billPrefix = 'INV') {
  const phone = bill.mobile?.replace(/\D/g, '').slice(-10)
  const plainText = buildBillMessageText(bill, store, billPrefix).replace(/\*/g, '')
  const target = phone ? `+91${phone}` : ''
  return `sms:${target}?body=${encodeURIComponent(plainText)}`
}

export function BillReceiptModal({
  bill,
  store,
  billPrefix = 'INV',
  onClose,
  onNewBill,
  onViewBills,
}) {
  // Lock background page scroll while modal is open
  useEffect(() => {
    if (!bill) return
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [bill])

  if (!bill) return null

  const whatsappUrl = buildWhatsAppBillUrl(bill, store, billPrefix)
  const smsUrl = buildSmsBillUrl(bill, store, billPrefix)

  const handleNativeShare = async () => {
    const text = buildBillMessageText(bill, store, billPrefix).replace(/\*/g, '')
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Receipt ${billPrefix}-${bill.id}`,
          text,
        })
      } catch {
        // User cancelled
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      alert('Receipt text copied to clipboard!')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/60 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[86dvh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-3">
          <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f6ea] text-[#0e7a28]">
              <i className="fa-solid fa-circle-check text-2xl" aria-hidden="true" />
            </div>
            <h3 className="mt-1.5 text-[17px] font-extrabold text-slate-900">
              Bill Created Successfully!
            </h3>
            <p className="text-[11.5px] text-slate-500">
              Stock updated automatically · Receipt {billPrefix}-{bill.id}
            </p>
          </div>
        </div>

        {/* Independently Scrollable Receipt Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3.5">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs">
            <div className="flex items-start justify-between border-b border-dashed border-slate-200 pb-2.5">
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {store?.storeName}
                </p>
                <p className="text-[11px] text-slate-500">
                  Owner: {store?.ownerName}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-bold text-slate-800">
                  {billPrefix}-{bill.id}
                </p>
                <p className="text-[10.5px] text-slate-500">
                  {bill.date}, {bill.time}
                </p>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold text-slate-900">{bill.customer}</p>
                {bill.mobile && <p className="text-slate-500">+91 {bill.mobile}</p>}
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                  STATUS_STYLES[bill.status]
                )}
              >
                {bill.status} · {bill.mode}
              </span>
            </div>

            <div className="mt-3 border-t border-slate-200/80 pt-2">
              <div className="grid grid-cols-[1fr_62px_68px] pb-1 text-[10px] font-bold uppercase text-slate-400">
                <span>Item</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Amt</span>
              </div>
              <div className="space-y-1.5">
                {bill.items.map((item) => (
                  <div
                    key={`${item.productId || item.name}`}
                    className="grid grid-cols-[1fr_62px_68px] text-slate-700"
                  >
                    <span className="truncate font-medium text-slate-900">
                      {item.name}
                    </span>
                    <span className="text-center font-medium">
                      {formatQty(item.qty, item.unit || 'pcs')}
                    </span>
                    <span className="text-right font-bold text-slate-900">
                      {formatINR(roundMoney(item.qty * item.rate))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 space-y-1 border-t border-dashed border-slate-300 pt-2.5">
              {bill.discount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Discount</span>
                  <span>- {formatINR(bill.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-slate-900">
                <span>Total Amount</span>
                <span>{formatINR(bill.total)}</span>
              </div>
              <div className="flex justify-between text-[#0e7a28]">
                <span className="font-medium">Paid ({bill.mode})</span>
                <span className="font-bold">{formatINR(bill.paid)}</span>
              </div>
              {bill.due > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span className="font-medium">Remaining Due</span>
                  <span className="font-bold">{formatINR(bill.due)}</span>
                </div>
              )}
              {bill.upiRef && (
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>UPI Ref / UTR</span>
                  <span className="font-mono font-semibold text-slate-700">
                    {bill.upiRef}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fixed Bottom Actions (never overlapped or clipped!) */}
        <div className="safe-bottom shrink-0 space-y-2 border-t border-slate-100 bg-white px-5 pt-3">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#16a34a] text-xs font-bold text-white shadow-xs hover:bg-[#15803d]"
            >
              <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
              WhatsApp
            </a>
            <a
              href={smsUrl}
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-sky-600 text-xs font-bold text-white shadow-xs hover:bg-sky-700"
            >
              <i className="fa-solid fa-comment-sms text-sm" aria-hidden="true" />
              SMS Text
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <i className="fa-solid fa-print" aria-hidden="true" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <i className="fa-solid fa-share-nodes" aria-hidden="true" />
              Share / Copy
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onViewBills}
              className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#ebf7ed] text-xs font-bold text-[#0e7a28]"
            >
              <i className="fa-regular fa-file-lines" aria-hidden="true" />
              Recent Bills
            </button>
            <button
              type="button"
              onClick={onNewBill}
              className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0b7a2a] text-xs font-bold text-white"
            >
              <i className="fa-solid fa-plus" aria-hidden="true" />
              New Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
