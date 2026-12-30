import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { formatINR } from '../../data/dashboardMockData'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import {
  buildSmsBillUrl,
  buildWhatsAppBillUrl,
} from '../NewBill/components/BillReceiptModal'
import { getStoreBills } from './bills.service'

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'PAID', label: 'Paid' },
  { id: 'PARTIAL', label: 'Partial' },
  { id: 'CREDIT', label: 'Credit' },
  { id: 'UPI', label: 'UPI QR' },
  { id: 'CASH', label: 'Cash' },
]

const STATUS_STYLES = {
  PAID: 'bg-[#e6f6ea] text-[#0e7a28]',
  PARTIAL: 'bg-sky-50 text-sky-700',
  CREDIT: 'bg-amber-50 text-amber-700',
}

const MODE_META = {
  UPI: { label: 'UPI QR', icon: 'fa-solid fa-qrcode', tint: 'bg-[#e8f6eb] text-[#0e7a28]' },
  CASH: { label: 'Cash', icon: 'fa-solid fa-money-bill-wave', tint: 'bg-sky-50 text-sky-700' },
  CREDIT: { label: 'Due', icon: 'fa-solid fa-clock', tint: 'bg-amber-50 text-amber-700' },
}

export default function RecentBillsPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const [bills] = useState(() => getStoreBills(session?.storeId))
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [selectedBill, setSelectedBill] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!selectedBill) return
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
    }
  }, [selectedBill])

  const prefix = session?.billPrefix || 'INV'

  const showNotice = (label) => {
    setToast(`${label} module is next — tell me which screen to build!`)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2600)
  }

  const filteredBills = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bills.filter((bill) => {
      const matchesFilter =
        filter === 'ALL' || bill.status === filter || bill.mode === filter
      const matchesQuery =
        !q ||
        bill.customer.toLowerCase().includes(q) ||
        `${prefix}-${bill.id}`.toLowerCase().includes(q) ||
        bill.mobile.includes(q)
      return matchesFilter && matchesQuery
    })
  }, [bills, query, filter, prefix])

  const totals = useMemo(() => {
    return filteredBills.reduce(
      (acc, bill) => {
        acc.amount += bill.total
        acc.collected += bill.paid
        acc.due += bill.due
        return acc
      },
      { amount: 0, collected: 0, due: 0 }
    )
  }, [filteredBills])

  const content = (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Page Heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Recent Bills
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {session?.storeName} · History of Cash, UPI QR &amp; Credit sales
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('/new-bill')}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] px-4 py-2 text-xs font-bold text-white shadow-sm transition active:scale-95 sm:text-sm"
        >
          <i className="fa-solid fa-plus" aria-hidden="true" />
          New Bill
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_3px_12px_rgba(15,23,42,0.03)] sm:p-4">
          <p className="text-[10.5px] font-medium text-slate-500 sm:text-xs">Total Billed</p>
          <p className="mt-0.5 text-sm font-extrabold text-slate-900 sm:text-xl">
            {formatINR(totals.amount)}
          </p>
          <p className="text-[10px] font-semibold text-slate-400">
            {filteredBills.length} bills
          </p>
        </div>
        <div className="rounded-2xl border border-[#d9efde] bg-[#f1faf3] p-3 sm:p-4">
          <p className="text-[10.5px] font-medium text-[#0e7a28] sm:text-xs">Collected</p>
          <p className="mt-0.5 text-sm font-extrabold text-[#0b6f24] sm:text-xl">
            {formatINR(totals.collected)}
          </p>
          <p className="text-[10px] font-semibold text-[#0e7a28]/80">Cash + UPI</p>
        </div>
        <div className="rounded-2xl border border-[#fde7ca] bg-[#fff8ef] p-3 sm:p-4">
          <p className="text-[10.5px] font-medium text-amber-700 sm:text-xs">Pending Due</p>
          <p className="mt-0.5 text-sm font-extrabold text-amber-800 sm:text-xl">
            {formatINR(totals.due)}
          </p>
          <p className="text-[10px] font-semibold text-amber-700/80">To collect</p>
        </div>
      </div>

      {/* Search & Filter Pills */}
      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_4px_16px_rgba(15,23,42,0.03)] sm:p-4">
        <div className="relative">
          <i
            className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search customer, mobile, or ${prefix}-1034...`}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#138c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138c30]/15"
          />
        </div>

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-bold transition',
                filter === item.id
                  ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bills List */}
      <div className="space-y-2.5">
        {filteredBills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <i className="fa-regular fa-file-lines mb-2 text-2xl text-slate-300" aria-hidden="true" />
            <p className="text-sm font-bold text-slate-700">No matching bills found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search or selecting another payment filter.
            </p>
          </div>
        ) : (
          filteredBills.map((bill) => {
            const mode = MODE_META[bill.mode] || MODE_META.CASH
            return (
              <button
                key={bill.id}
                type="button"
                onClick={() => setSelectedBill(bill)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 text-left shadow-[0_3px_12px_rgba(15,23,42,0.03)] transition hover:border-[#9ad0a6] active:scale-[0.99] sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${mode.tint}`}
                  >
                    <i className={`${mode.icon} text-base`} aria-hidden="true" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {bill.customer}
                      </p>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          STATUS_STYLES[bill.status]
                        )}
                      >
                        {bill.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {prefix}-{bill.id}
                      </span>{' '}
                      · {bill.items.length} items · {bill.date}, {bill.time}
                    </p>
                    {bill.due > 0 && (
                      <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                        Paid {formatINR(bill.paid)} · Due {formatINR(bill.due)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[15px] font-extrabold text-slate-900">
                    {formatINR(bill.total)}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-slate-500">
                    {mode.label}
                  </p>
                </div>
              </button>
            )
          })
        )}
      </div>

      {/* Receipt Preview Modal */}
      {selectedBill && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setSelectedBill(null)}
        >
          <div
            className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-5 pt-4">
              <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
              <div className="flex items-start justify-between gap-2 border-b border-dashed border-slate-200 pb-3.5">
                <div>
                  <p className="text-base font-extrabold text-slate-900">
                    {session?.storeName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Receipt {prefix}-{selectedBill.id} · {selectedBill.date},{' '}
                    {selectedBill.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBill(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-600"
                  aria-label="Close receipt"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3.5">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{selectedBill.customer}</p>
                  <p className="text-slate-500">+91 {selectedBill.mobile}</p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[10.5px] font-bold',
                    STATUS_STYLES[selectedBill.status]
                  )}
                >
                  {selectedBill.status} · {MODE_META[selectedBill.mode]?.label}
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/70">
                <div className="grid grid-cols-[1fr_44px_76px] border-b border-slate-200/70 px-3 py-2 text-[10.5px] font-bold uppercase text-slate-500">
                  <span>Item</span>
                  <span className="text-center">Qty</span>
                  <span className="text-right">Amount</span>
                </div>
                <div className="divide-y divide-slate-100 px-3">
                  {selectedBill.items.map((item) => (
                    <div
                      key={item.name}
                      className="grid grid-cols-[1fr_44px_76px] py-2 text-xs text-slate-700"
                    >
                      <span className="truncate font-medium text-slate-900">
                        {item.name}
                      </span>
                      <span className="text-center">{item.qty}</span>
                      <span className="text-right font-bold text-slate-900">
                        {formatINR(item.qty * item.rate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs">
                {selectedBill.discount > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Discount</span>
                    <span>- {formatINR(selectedBill.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-slate-900">
                  <span>Total Amount</span>
                  <span>{formatINR(selectedBill.total)}</span>
                </div>
                <div className="flex justify-between text-[#0e7a28]">
                  <span className="font-medium">Paid</span>
                  <span className="font-bold">{formatINR(selectedBill.paid)}</span>
                </div>
                {selectedBill.due > 0 && (
                  <div className="flex justify-between text-amber-700">
                    <span className="font-medium">Due Balance</span>
                    <span className="font-bold">{formatINR(selectedBill.due)}</span>
                  </div>
                )}
                {selectedBill.upiRef && (
                  <div className="flex justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    <span>UPI Ref / UTR</span>
                    <span className="font-mono font-semibold text-slate-700">
                      {selectedBill.upiRef}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="safe-bottom shrink-0 grid grid-cols-3 gap-2 border-t border-slate-100 bg-white px-5 pt-3">
              <a
                href={buildWhatsAppBillUrl(selectedBill, session, prefix)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#16a34a] text-xs font-bold text-white hover:bg-[#15803d]"
              >
                <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={buildSmsBillUrl(selectedBill, session, prefix)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-sky-600 text-xs font-bold text-white hover:bg-sky-700"
              >
                <i className="fa-solid fa-comment-sms text-sm" aria-hidden="true" />
                SMS
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <i className="fa-solid fa-print" aria-hidden="true" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-40 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
          <i className="fa-solid fa-circle-info mr-1.5 text-emerald-400" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="bills"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onNavNotice={showNotice}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="bills"
      showGreeting={false}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={showNotice}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
