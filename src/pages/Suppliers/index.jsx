import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { formatINR } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { formatQty } from '../../utils/quantity'
import { getStorePurchases } from '../Purchases/purchases.service'
import { getStoreSuppliers, saveStoreSupplier } from './suppliers.service'

function SuppliersHeroArt() {
  return (
    <svg viewBox="0 0 136 92" className="h-[78px] w-[114px] select-none" aria-hidden="true">
      <ellipse cx="68" cy="84" rx="50" ry="6" fill="#064e20" opacity="0.28" />
      <rect x="16" y="34" width="66" height="36" rx="6" fill="#ffffff" />
      <rect x="26" y="42" width="18" height="14" rx="2" fill="#bbf7d0" />
      <rect x="48" y="42" width="18" height="14" rx="2" fill="#86efac" />
      <path d="M82 44 H104 L116 58 V70 H82 Z" fill="#fef3c7" />
      <path d="M88 49 H101 L109 58 H88 Z" fill="#93c5fd" />
      <circle cx="38" cy="72" r="9" fill="#1e293b" />
      <circle cx="38" cy="72" r="4" fill="#94a3b8" />
      <circle cx="98" cy="72" r="9" fill="#1e293b" />
      <circle cx="98" cy="72" r="4" fill="#94a3b8" />
    </svg>
  )
}

const EMPTY_FORM = {
  name: '',
  contactPerson: '',
  mobile: '',
  address: '',
  gstNumber: '',
}

export default function SuppliersPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId

  const [suppliers, setSuppliers] = useState(() => getStoreSuppliers(storeId))
  const purchases = useMemo(() => getStorePurchases(storeId), [storeId])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [historyTarget, setHistoryTarget] = useState(null)
  const [toast, setToast] = useState('')

  useBodyScrollLock(modalOpen || Boolean(historyTarget))

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2600)
  }

  const purchasesBySupplier = useMemo(() => {
    const map = {}
    purchases.forEach((p) => {
      if (!map[p.supplierId]) map[p.supplierId] = { count: 0, total: 0, list: [] }
      map[p.supplierId].count += 1
      map[p.supplierId].total += p.total || 0
      map[p.supplierId].list.push(p)
    })
    return map
  }, [purchases])

  const kpis = useMemo(() => {
    const totalPurchased = purchases.reduce((s, p) => s + (p.total || 0), 0)
    const totalPayable = suppliers.reduce((s, sup) => s + (sup.pendingPayable || 0), 0)
    return {
      totalSuppliers: suppliers.length,
      totalPurchased,
      ordersCount: purchases.length,
      totalPayable,
    }
  }, [suppliers, purchases])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return suppliers
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.contactPerson && s.contactPerson.toLowerCase().includes(q)) ||
        (s.mobile && s.mobile.includes(q)) ||
        (s.gstNumber && s.gstNumber.toLowerCase().includes(q))
    )
  }, [suppliers, query])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (sup) => {
    setEditingId(sup.id)
    setForm({
      name: sup.name,
      contactPerson: sup.contactPerson || '',
      mobile: sup.mobile || '',
      address: sup.address || '',
      gstNumber: sup.gstNumber || '',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Supplier name is required')
      return
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError('Enter a valid 10-digit mobile number')
      return
    }
    const next = saveStoreSupplier(storeId, form, editingId)
    setSuppliers(next)
    setModalOpen(false)
    showToast(editingId ? `Updated "${form.name.trim()}"` : `Added supplier "${form.name.trim()}"`)
  }

  const historyList = historyTarget
    ? purchasesBySupplier[historyTarget.id]?.list || []
    : []

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-9 pt-4 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 max-w-[60%]">
              <h1 className="text-[23px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                Suppliers
              </h1>
              <p className="mt-1 text-[12px] leading-snug text-emerald-50/95 lg:text-sm">
                Manage distributors, contact details &amp; purchase history
              </p>
            </div>
            <SuppliersHeroArt />
          </div>
          <svg
            viewBox="0 0 390 26"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px h-[22px] w-full lg:hidden"
            aria-hidden="true"
          >
            <path d="M0,24 Q195,-2 390,24 L390,26 L0,26 Z" fill="#edf5f0" />
          </svg>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-2 min-[375px]:grid-cols-4 sm:gap-3">
        <div className="rounded-2xl border border-[#d3eedb] bg-gradient-to-b from-[#eefbf1] to-[#e4f7e8] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-truck text-sm text-[#0e7a28]" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Suppliers</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-slate-900 sm:text-xl">{kpis.totalSuppliers}</p>
        </div>
        <div className="rounded-2xl border border-[#d5e7ff] bg-gradient-to-b from-[#f0f7ff] to-[#e5f1ff] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-cart-shopping text-sm text-sky-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Purchased</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-slate-900 sm:text-xl">
            {formatINR(kpis.totalPurchased)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dafd] bg-gradient-to-b from-[#f6f2ff] to-[#eee8ff] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-file-invoice text-sm text-violet-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Orders</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-slate-900 sm:text-xl">{kpis.ordersCount}</p>
        </div>
        <div className="rounded-2xl border border-[#fde7c6] bg-gradient-to-b from-[#fff9ee] to-[#fff2dc] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-clock text-sm text-amber-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Payable</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-amber-800 sm:text-xl">
            {formatINR(kpis.totalPayable)}
          </p>
        </div>
      </div>

      {/* Search + Add */}
      <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
        <div className="relative min-w-0 flex-1">
          <i
            className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search supplier name, mobile, GST..."
            className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-[#0e7a28] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0b7a2a] px-3.5 text-xs font-bold text-white shadow-xs active:scale-95"
        >
          <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
          <span className="hidden sm:inline">Add Supplier</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Supplier Cards */}
      <div className="grid gap-2.5 md:grid-cols-2">
        {filtered.map((sup) => {
          const meta = purchasesBySupplier[sup.id] || { count: 0, total: 0 }
          const payable = sup.pendingPayable || 0
          return (
            <div
              key={sup.id}
              className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fdecf2] text-[#e11d60]">
                    <i className="fa-solid fa-truck text-base" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-extrabold text-slate-900">
                      {sup.name}
                    </p>
                    <p className="truncate text-[11.5px] text-slate-500">
                      {sup.contactPerson ? `${sup.contactPerson} · ` : ''}+91 {sup.mobile}
                    </p>
                    {sup.address && (
                      <p className="truncate text-[10.5px] text-slate-400">{sup.address}</p>
                    )}
                  </div>
                </div>

                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                    payable > 0 ? 'bg-amber-100 text-amber-800' : 'bg-[#e6f6ea] text-[#0e7a28]'
                  )}
                >
                  {payable > 0 ? `Pay ${formatINR(payable)}` : 'Settled'}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-xl bg-slate-50/80 px-3 py-2 text-[11px] text-slate-600">
                <span>
                  Orders: <strong className="text-slate-900">{meta.count}</strong> · Total:{' '}
                  <strong className="text-slate-900">{formatINR(meta.total)}</strong>
                </span>
                {sup.gstNumber && (
                  <span className="truncate font-mono text-[10px] font-semibold text-slate-500">
                    GST: {sup.gstNumber}
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <a
                  href={`tel:+91${sup.mobile}`}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700"
                >
                  <i className="fa-solid fa-phone text-[10px]" aria-hidden="true" />
                  Call
                </a>
                <a
                  href={`https://wa.me/91${sup.mobile}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e8f7ec] px-2.5 text-[11px] font-bold text-[#0e7a28]"
                >
                  <i className="fa-brands fa-whatsapp text-xs" aria-hidden="true" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => openEdit(sup)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700"
                >
                  <i className="fa-regular fa-pen-to-square text-[10px]" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTarget(sup)}
                  className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 text-[11px] font-bold text-slate-700"
                >
                  <i className="fa-solid fa-clock-rotate-left text-[10px]" aria-hidden="true" />
                  History
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add / Edit Supplier Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            className="safe-bottom max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingId ? 'Edit Supplier' : 'Add New Supplier'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
            )}

            <div className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Supplier / Distributor Name *"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Contact Person (Optional)"
                value={form.contactPerson}
                onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit Mobile Number *"
                value={form.mobile}
                onChange={(e) =>
                  setForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Address (Optional)"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="text"
                placeholder="GST Number (Optional)"
                value={form.gstNumber}
                onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white"
              >
                {editingId ? 'Update Supplier' : 'Save Supplier'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Supplier Purchase History Modal */}
      {historyTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setHistoryTarget(null)}
        >
          <div
            className="flex max-h-[84dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-3">
              <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {historyTarget.name}
                  </h3>
                  <p className="text-xs text-slate-500">Purchase History</p>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryTarget(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-5 py-4">
              {historyList.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No purchases recorded from this supplier yet.
                </p>
              ) : (
                historyList.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{p.invoiceNo || p.id}</span>
                      <span>{formatINR(p.total)}</span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-slate-500">
                      {p.date} · {p.status} {p.due > 0 ? `(Due ${formatINR(p.due)})` : ''}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      {p.items.map((it) => `${it.name} (${formatQty(it.qty, it.unit)})`).join(', ')}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="safe-bottom shrink-0 border-t border-slate-100 px-5 pt-3">
              <button
                type="button"
                onClick={() => {
                  setHistoryTarget(null)
                  onNavigate?.('/purchases')
                }}
                className="h-11 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-xs font-bold text-white"
              >
                + Record New Purchase
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[75] w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
          <i className="fa-solid fa-circle-check mr-1.5 text-emerald-400" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="suppliers"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onNavNotice={(label) => showToast(`${label} module is coming next!`)}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="suppliers"
      showGreeting={false}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={(label) => showToast(`${label} module is coming next!`)}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
