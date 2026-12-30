import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { formatINR } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { isContactPickerSupported } from '../NewBill/components/CustomerDetailsSheet'
import { getStoreBills } from '../RecentBills/bills.service'
import {
  addStoreCustomer,
  buildDueReminderSmsUrl,
  buildDueReminderText,
  buildDueReminderWhatsAppUrl,
  getCustomerPayments,
  getStoreCustomers,
  receiveCustomerPayment,
} from './customers.service'
import { formatQty, roundMoney } from '../../utils/quantity'

const FILTERS = [
  { id: 'ALL', label: 'All Customers' },
  { id: 'DUE', label: 'Due Pending' },
  { id: 'CLEAR', label: 'Clear Balance' },
]

function CustomersHeroArt() {
  return (
    <svg viewBox="0 0 132 92" className="h-[78px] w-[112px] select-none" aria-hidden="true">
      <ellipse cx="66" cy="84" rx="48" ry="6" fill="#064e20" opacity="0.28" />
      <circle cx="42" cy="36" r="14" fill="#bbf7d0" />
      <path d="M20 74 C20 56 64 56 64 74 Z" fill="#86efac" />
      <circle cx="76" cy="30" r="16" fill="#ffffff" />
      <path d="M48 76 C48 54 104 54 104 76 Z" fill="#ffffff" />
      <circle cx="102" cy="28" r="12" fill="#facc15" stroke="#0b7a2a" strokeWidth="2" />
      <text x="102" y="33" textAnchor="middle" fontSize="13" fontWeight="900" fill="#065f24">
        ₹
      </text>
    </svg>
  )
}

export default function CustomersPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId
  const prefix = session?.billPrefix || 'INV'

  const [customers, setCustomers] = useState(() => getStoreCustomers(storeId))
  const [payments, setPayments] = useState(() => getCustomerPayments(storeId))
  const bills = useMemo(() => getStoreBills(storeId), [storeId])

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [toast, setToast] = useState('')

  // Modals
  const [addOpen, setAddOpen] = useState(false)
  const [newForm, setNewForm] = useState({ name: '', mobile: '', address: '' })
  const [addError, setAddError] = useState('')

  const [payTarget, setPayTarget] = useState(null)
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState('UPI')
  const [payNote, setPayNote] = useState('')
  const [payError, setPayError] = useState('')

  const [ledgerTarget, setLedgerTarget] = useState(null)
  const [reminderTarget, setReminderTarget] = useState(null)

  useBodyScrollLock(
    addOpen || Boolean(payTarget) || Boolean(ledgerTarget) || Boolean(reminderTarget)
  )

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  // Live bill metrics per customer
  const customerStats = useMemo(() => {
    const map = {}
    bills.forEach((b) => {
      const key = b.customerId || b.mobile || b.customer
      if (!map[key]) map[key] = { count: 0, spent: 0, bills: [] }
      map[key].count += 1
      map[key].spent += b.total || 0
      map[key].bills.push(b)
    })
    return map
  }, [bills])

  const getCustomerMeta = (c) => {
    return (
      customerStats[c.id] ||
      customerStats[c.mobile] ||
      customerStats[c.name] || { count: 0, spent: 0, bills: [] }
    )
  }

  const kpis = useMemo(() => {
    const withDue = customers.filter((c) => (c.dueBalance || 0) > 0).length
    const totalDue = customers.reduce((sum, c) => sum + (c.dueBalance || 0), 0)
    const totalCollected = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
    return {
      total: customers.length,
      withDue,
      totalDue,
      totalCollected,
    }
  }, [customers, payments])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return customers.filter((c) => {
      const due = c.dueBalance || 0
      const matchesFilter =
        filter === 'ALL' || (filter === 'DUE' ? due > 0 : due === 0)
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.mobile && c.mobile.includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
      return matchesFilter && matchesQuery
    })
  }, [customers, query, filter])

  const handlePickContact = async () => {
    if (!isContactPickerSupported()) {
      setAddError('Contact Picker works on Android Chrome / PWA over HTTPS.')
      return
    }
    try {
      const picked = await navigator.contacts.select(['name', 'tel'], { multiple: false })
      const c = picked?.[0]
      if (!c) return
      setNewForm((prev) => ({
        ...prev,
        name: c.name?.[0] || prev.name,
        mobile: (c.tel?.[0] || '').replace(/\D/g, '').slice(-10) || prev.mobile,
      }))
      setAddError('')
    } catch {
      setAddError('Could not open phone contacts.')
    }
  }

  const handleCreateCustomer = (e) => {
    e.preventDefault()
    if (!newForm.name.trim()) {
      setAddError('Customer name is required')
      return
    }
    if (newForm.mobile.trim() && !/^[6-9]\d{9}$/.test(newForm.mobile.trim())) {
      setAddError('Enter a valid 10-digit mobile number')
      return
    }
    const res = addStoreCustomer(storeId, newForm)
    setCustomers(res.customers)
    setNewForm({ name: '', mobile: '', address: '' })
    setAddError('')
    setAddOpen(false)
    showToast(`Added "${res.customer.name}"`)
  }

  const handleReceivePayment = (e) => {
    e.preventDefault()
    try {
      const res = receiveCustomerPayment(storeId, {
        customerId: payTarget.id,
        customerName: payTarget.name,
        amount: payAmount,
        mode: payMode,
        note: payNote,
      })
      setCustomers(res.customers)
      setPayments(res.payments)
      setPayTarget(null)
      setPayAmount('')
      setPayNote('')
      setPayError('')
      showToast(`Received ${formatINR(res.payment.amount)} from ${res.payment.customerName}`)
    } catch (err) {
      setPayError(err.message)
    }
  }

  const getReminderParams = (customer) => ({
    customer,
    dueBills: getCustomerMeta(customer).bills.filter((b) => (b.due || 0) > 0),
    store: session,
    billPrefix: prefix,
  })

  const ledgerBills = ledgerTarget ? getCustomerMeta(ledgerTarget).bills : []
  const ledgerPayments = ledgerTarget
    ? payments.filter((p) => p.customerId === ledgerTarget.id)
    : []

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      {/* Curved Emerald Hero */}
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-9 pt-4 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 max-w-[60%]">
              <h1 className="text-[23px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                Customers &amp; Due
              </h1>
              <p className="mt-1 text-[12px] leading-snug text-emerald-50/95 lg:text-sm">
                Manage credit (udhar), collect payments &amp; send reminders
              </p>
            </div>
            <CustomersHeroArt />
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

      {/* 4 Pastel KPI Cards */}
      <div className="grid grid-cols-2 gap-2 min-[375px]:grid-cols-4 sm:gap-3">
        <div className="rounded-2xl border border-[#d3eedb] bg-gradient-to-b from-[#eefbf1] to-[#e4f7e8] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-users text-sm text-[#0e7a28]" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Customers</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-slate-900 sm:text-xl">{kpis.total}</p>
        </div>
        <div className="rounded-2xl border border-[#fde7c6] bg-gradient-to-b from-[#fff9ee] to-[#fff2dc] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-clock text-sm text-amber-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">With Due</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-amber-800 sm:text-xl">{kpis.withDue}</p>
        </div>
        <div className="rounded-2xl border border-[#fcd1dc] bg-gradient-to-b from-[#fff1f4] to-[#ffe6ec] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-wallet text-sm text-rose-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Pending Due</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-rose-700 sm:text-xl">
            {formatINR(kpis.totalDue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#d5e7ff] bg-gradient-to-b from-[#f0f7ff] to-[#e5f1ff] p-2.5 sm:p-3.5">
          <i className="fa-solid fa-circle-check text-sm text-sky-600" aria-hidden="true" />
          <p className="mt-1 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">Collected</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-slate-900 sm:text-xl">
            {formatINR(kpis.totalCollected)}
          </p>
        </div>
      </div>

      {/* Search + Filter + Add Customer */}
      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
        <div className="flex min-w-0 items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <i
              className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer name or mobile..."
              className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setAddError('')
              setAddOpen(true)
            }}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0b7a2a] px-3.5 text-xs font-bold text-white shadow-xs active:scale-95"
          >
            <i className="fa-solid fa-user-plus" aria-hidden="true" />
            <span className="hidden sm:inline">Add Customer</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-bold transition',
                filter === f.id
                  ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                  : 'border-slate-200 bg-white text-slate-600'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <i className="fa-solid fa-users mb-2 text-2xl text-slate-300" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-700">No customers found</p>
        </div>
      ) : (
        <div className="grid gap-2.5 md:grid-cols-2">
          {filtered.map((customer) => {
            const due = customer.dueBalance || 0
            const meta = getCustomerMeta(customer)
            const initials = customer.name
              .split(' ')
              .filter(Boolean)
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()

            return (
              <div
                key={customer.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf7ed] text-sm font-extrabold text-[#0e7a28]">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-extrabold text-slate-900">
                        {customer.name}
                      </p>
                      <p className="truncate text-[11.5px] text-slate-500">
                        {customer.mobile ? `+91 ${customer.mobile}` : 'No mobile saved'}
                      </p>
                      {customer.address && (
                        <p className="truncate text-[10.5px] text-slate-400">
                          {customer.address}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span
                      className={cn(
                        'inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                        due > 0
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#e6f6ea] text-[#0e7a28]'
                      )}
                    >
                      {due > 0 ? `Due ${formatINR(due)}` : 'Clear'}
                    </span>
                    <p className="mt-1 text-[10.5px] font-medium text-slate-500">
                      {meta.count} bills · {formatINR(meta.spent)}
                    </p>
                  </div>
                </div>

                {/* Purchased Items on Pending Due Bills */}
                {due > 0 && (() => {
                  const unpaidBills = meta.bills.filter((b) => (b.due || 0) > 0)
                  if (unpaidBills.length === 0) return null
                  return (
                    <div className="mt-2.5 space-y-1.5 rounded-xl border border-[#fde7ca] bg-[#fffaf1] p-2.5 text-[11px]">
                      <p className="font-bold text-amber-800">
                        Pending Purchased Items:
                      </p>
                      {unpaidBills.map((bill) => (
                        <div key={bill.id} className="space-y-0.5">
                          <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-800">
                            <span>
                              {prefix}-{bill.id} · {bill.date}
                            </span>
                            <span className="text-amber-700">
                              Due {formatINR(bill.due)}
                            </span>
                          </div>
                          <p className="leading-snug text-slate-600">
                            {(bill.items || [])
                              .map(
                                (it) =>
                                  `${it.name} (${formatQty(it.qty, it.unit || 'pcs')})`
                              )
                              .join(', ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )
                })()}

                {/* Action Row */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                  {due > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(customer)
                        setPayAmount(String(due))
                        setPayMode('UPI')
                        setPayError('')
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#0b7a2a] px-3 text-[11px] font-bold text-white active:scale-95"
                    >
                      <i className="fa-solid fa-indian-rupee-sign text-[10px]" aria-hidden="true" />
                      Receive Due
                    </button>
                  )}

                  {due > 0 && (
                    <button
                      type="button"
                      onClick={() => setReminderTarget(customer)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#e8f7ec] px-3 text-[11px] font-bold text-[#0e7a28] active:scale-95"
                    >
                      <i className="fa-solid fa-paper-plane text-[10px]" aria-hidden="true" />
                      Remind (WA / SMS)
                    </button>
                  )}

                  {customer.mobile && (
                    <a
                      href={`tel:+91${customer.mobile}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-slate-700"
                    >
                      <i className="fa-solid fa-phone text-[10px]" aria-hidden="true" />
                      Call
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setLedgerTarget(customer)}
                    className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <i className="fa-solid fa-book-open text-[10px]" aria-hidden="true" />
                    Ledger
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Customer Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setAddOpen(false)}
        >
          <form
            onSubmit={handleCreateCustomer}
            className="safe-bottom max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Add New Customer</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            {addError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {addError}
              </p>
            )}

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Customer Name *</label>
                <button
                  type="button"
                  onClick={handlePickContact}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#e8f7ec] px-2.5 py-1 text-[10.5px] font-bold text-[#0e7a28]"
                >
                  <i className="fa-solid fa-address-book text-[10px]" aria-hidden="true" />
                  Pick Contact
                </button>
              </div>
              <input
                type="text"
                value={newForm.name}
                onChange={(e) => setNewForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Enter full name"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={newForm.mobile}
                onChange={(e) =>
                  setNewForm((p) => ({
                    ...p,
                    mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                placeholder="Mobile Number (Optional)"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />

              <input
                type="text"
                value={newForm.address}
                onChange={(e) => setNewForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Address (Optional)"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />

              <button
                type="submit"
                className="mt-2 h-12 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white shadow-sm"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receive Due Payment Modal */}
      {payTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setPayTarget(null)}
        >
          <form
            onSubmit={handleReceivePayment}
            className="safe-bottom max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Receive Due Payment
                </h3>
                <p className="text-xs text-slate-500">
                  {payTarget.name} · Pending {formatINR(payTarget.dueBalance)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            {payError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {payError}
              </p>
            )}

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Amount Received (₹)</label>
                <button
                  type="button"
                  onClick={() => setPayAmount(String(payTarget.dueBalance))}
                  className="cursor-pointer rounded-full bg-[#e6f6ea] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0e7a28]"
                >
                  Full {formatINR(payTarget.dueBalance)}
                </button>
              </div>
              <input
                type="number"
                inputMode="decimal"
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 px-3.5 text-base font-extrabold focus:border-[#0e7a28] focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                {['UPI', 'CASH'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMode(m)}
                    className={cn(
                      'h-10 cursor-pointer rounded-xl border text-xs font-bold',
                      payMode === m
                        ? 'border-[#0b7a2a] bg-[#eaf7ed] text-[#0e7a28]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    )}
                  >
                    {m === 'UPI' ? 'UPI QR' : 'Cash'}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                placeholder="Note / UTR (Optional)"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />

              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white shadow-sm"
              >
                Confirm Payment Received
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Ledger Modal */}
      {ledgerTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setLedgerTarget(null)}
        >
          <div
            className="flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-3">
              <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {ledgerTarget.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Due Balance:{' '}
                    <strong className={ledgerTarget.dueBalance > 0 ? 'text-amber-700' : 'text-[#0e7a28]'}>
                      {formatINR(ledgerTarget.dueBalance || 0)}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLedgerTarget(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4">
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase text-slate-500">
                  Purchase Bills ({ledgerBills.length})
                </p>
                {ledgerBills.length === 0 ? (
                  <p className="text-xs text-slate-400">No bills recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {ledgerBills.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900">
                              {prefix}-{b.id}
                            </p>
                            <p className="text-[10.5px] text-slate-500">
                              {b.date} · {b.mode} · {b.status}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-slate-900">{formatINR(b.total)}</p>
                            {b.due > 0 && (
                              <p className="text-[10.5px] font-bold text-amber-700">
                                Due {formatINR(b.due)}
                              </p>
                            )}
                          </div>
                        </div>

                        {(b.items || []).length > 0 && (
                          <div className="mt-2 space-y-1 border-t border-slate-200/70 pt-2">
                            {b.items.map((it) => (
                              <div
                                key={`${b.id}-${it.productId || it.name}`}
                                className="flex items-center justify-between gap-2 text-[11px] text-slate-600"
                              >
                                <span className="truncate">
                                  • {it.name} ({formatQty(it.qty, it.unit || 'pcs')})
                                </span>
                                <span className="shrink-0 font-semibold text-slate-800">
                                  {formatINR(roundMoney(it.qty * it.rate))}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="mb-2 text-xs font-extrabold uppercase text-slate-500">
                  Payments Received ({ledgerPayments.length})
                </p>
                {ledgerPayments.length === 0 ? (
                  <p className="text-xs text-slate-400">No due payments logged yet.</p>
                ) : (
                  <div className="space-y-2">
                    {ledgerPayments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-[#d6ecd9] bg-[#f1faf3] px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#0b6f24]">+{formatINR(p.amount)}</p>
                          <p className="text-[10.5px] text-slate-600">
                            {p.date} · {p.mode} {p.note ? `· ${p.note}` : ''}
                          </p>
                        </div>
                        <i className="fa-solid fa-circle-check text-[#0e7a28]" aria-hidden="true" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="safe-bottom shrink-0 border-t border-slate-100 px-5 pt-3">
              <button
                type="button"
                onClick={() => setLedgerTarget(null)}
                className="h-11 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-xs font-bold text-white"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reminder Message Preview Modal (WhatsApp + SMS Text + Copy) */}
      {reminderTarget && (() => {
        const params = getReminderParams(reminderTarget)
        const previewText = buildDueReminderText({ ...params, plain: true })
        return (
          <div
            className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
            onClick={() => setReminderTarget(null)}
          >
            <div
              className="flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-3">
                <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Send Due Reminder
                    </h3>
                    <p className="text-xs text-slate-500">
                      {reminderTarget.name} ·{' '}
                      {reminderTarget.mobile ? `+91 ${reminderTarget.mobile}` : 'No mobile'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReminderTarget(null)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Message Preview (Includes Purchased Items)
                </p>
                <pre className="whitespace-pre-wrap rounded-2xl border border-[#d6ecd9] bg-[#f4fbf5] p-3.5 font-sans text-xs leading-relaxed text-slate-800">
                  {previewText}
                </pre>
              </div>

              <div className="safe-bottom shrink-0 space-y-2 border-t border-slate-100 bg-white px-5 pt-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={buildDueReminderWhatsAppUrl(params)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#16a34a] text-xs font-bold text-white shadow-xs"
                  >
                    <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
                    Send WhatsApp
                  </a>
                  <a
                    href={buildDueReminderSmsUrl(params)}
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-sky-600 text-xs font-bold text-white shadow-xs"
                  >
                    <i className="fa-solid fa-comment-sms text-sm" aria-hidden="true" />
                    Send SMS Text
                  </a>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(previewText)
                      showToast('Reminder text copied!')
                    } catch {
                      showToast('Could not copy text')
                    }
                  }}
                  className="flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <i className="fa-regular fa-copy" aria-hidden="true" />
                  Copy Reminder Text
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[70] w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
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
        activeNav="customers"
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
      activeNav="customers"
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
