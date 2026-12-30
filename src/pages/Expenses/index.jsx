import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { formatINR } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import {
  addStoreExpense,
  deleteStoreExpense,
  getStoreExpenses,
  updateStoreExpense,
} from '../Reports/reports.service'

const CATEGORIES = ['Utilities', 'Rent', 'Staff Salary', 'Operations', 'Transport', 'Other']

const CAT_META = {
  Utilities: { icon: 'fa-solid fa-bolt', tile: 'bg-amber-50 text-amber-600', bar: 'bg-amber-500' },
  Rent: { icon: 'fa-solid fa-building', tile: 'bg-sky-50 text-sky-600', bar: 'bg-sky-500' },
  'Staff Salary': { icon: 'fa-solid fa-user-tie', tile: 'bg-violet-50 text-violet-600', bar: 'bg-violet-500' },
  Operations: { icon: 'fa-solid fa-box', tile: 'bg-[#eaf7ed] text-[#0e7a28]', bar: 'bg-[#0e7a28]' },
  Transport: { icon: 'fa-solid fa-truck', tile: 'bg-rose-50 text-rose-600', bar: 'bg-rose-500' },
  Other: { icon: 'fa-solid fa-wallet', tile: 'bg-slate-100 text-slate-600', bar: 'bg-slate-500' },
}

function ExpensesHeroArt() {
  return (
    <svg viewBox="0 0 132 92" className="h-[78px] w-[112px] select-none" aria-hidden="true">
      <ellipse cx="66" cy="84" rx="46" ry="6" fill="#064e20" opacity="0.28" />
      <rect x="24" y="28" width="76" height="48" rx="10" fill="#fde68a" />
      <rect x="24" y="24" width="76" height="16" rx="6" fill="#f59e0b" />
      <rect x="74" y="46" width="32" height="16" rx="6" fill="#d97706" />
      <circle cx="84" cy="54" r="3.5" fill="#fef3c7" />
      <circle cx="52" cy="18" r="10" fill="#22c55e" stroke="#ffffff" strokeWidth="2" />
      <text x="52" y="22" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">
        ₹
      </text>
    </svg>
  )
}

const EMPTY_FORM = {
  title: '',
  category: 'Utilities',
  amount: '',
  mode: 'CASH',
  note: '',
  date: new Date().toISOString().slice(0, 10),
}

export default function ExpensesPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId

  const [expenses, setExpenses] = useState(() => getStoreExpenses(storeId))
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useBodyScrollLock(modalOpen)

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2600)
  }

  const todayStr = new Date().toISOString().slice(0, 10)
  const kpis = useMemo(() => {
    const todayTotal = expenses
      .filter((e) => e.date === todayStr)
      .reduce((s, e) => s + (e.amount || 0), 0)
    const total = expenses.reduce((s, e) => s + (e.amount || 0), 0)
    const byCat = {}
    expenses.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + (e.amount || 0)
    })
    const topEntry = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]
    return {
      todayTotal,
      total,
      count: expenses.length,
      topCategory: topEntry ? topEntry[0] : '—',
      byCat,
    }
  }, [expenses, todayStr])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return expenses.filter((e) => {
      const okCat = catFilter === 'ALL' || e.category === catFilter
      const okQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      return okCat && okQuery
    })
  }, [expenses, query, catFilter])

  const openAdd = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, date: todayStr })
    setError('')
    setModalOpen(true)
  }

  const openEdit = (exp) => {
    setEditingId(exp.id)
    setForm({
      title: exp.title,
      category: exp.category,
      amount: String(exp.amount),
      mode: exp.mode || 'CASH',
      note: exp.note || '',
      date: exp.date,
    })
    setError('')
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    try {
      const next = editingId
        ? updateStoreExpense(storeId, editingId, form)
        : addStoreExpense(storeId, form)
      setExpenses(next)
      setModalOpen(false)
      showToast(editingId ? 'Expense updated!' : 'Expense saved & synced with Reports!')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = (id) => {
    setExpenses(deleteStoreExpense(storeId, id))
    showToast('Expense removed')
  }

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-9 pt-4 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 max-w-[60%]">
              <h1 className="text-[23px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                Expenses
              </h1>
              <p className="mt-1 text-[12px] leading-snug text-emerald-50/95 lg:text-sm">
                Track rent, electricity, salaries &amp; daily store costs
              </p>
            </div>
            <ExpensesHeroArt />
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
        <div className="rounded-2xl border border-[#fde7c6] bg-gradient-to-b from-[#fff9ee] to-[#fff2dc] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-amber-700 sm:text-xs">Today</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-amber-900 sm:text-xl">
            {formatINR(kpis.todayTotal)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#fcd1dc] bg-gradient-to-b from-[#fff1f4] to-[#ffe6ec] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-rose-700 sm:text-xs">Total</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-rose-800 sm:text-xl">
            {formatINR(kpis.total)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#d5e7ff] bg-gradient-to-b from-[#f0f7ff] to-[#e5f1ff] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-sky-700 sm:text-xs">Entries</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-slate-900 sm:text-xl">{kpis.count}</p>
        </div>
        <div className="rounded-2xl border border-[#d3eedb] bg-gradient-to-b from-[#eefbf1] to-[#e4f7e8] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-[#0e7a28] sm:text-xs">Top Spend</p>
          <p className="mt-0.5 truncate text-[13px] font-extrabold text-slate-900 sm:text-base">
            {kpis.topCategory}
          </p>
        </div>
      </div>

      {/* Category Spend Breakdown */}
      {kpis.total > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
          <h2 className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
            Expense Breakdown
          </h2>
          <div className="space-y-2">
            {Object.entries(kpis.byCat)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amt]) => {
                const pct = Math.round((amt / kpis.total) * 100)
                const meta = CAT_META[cat] || CAT_META.Other
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-[11.5px]">
                      <span className="font-bold text-slate-700">{cat}</span>
                      <span className="font-extrabold text-slate-900">
                        {formatINR(amt)}{' '}
                        <span className="font-medium text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${meta.bar}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* Search + Category Pills + Add */}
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
              placeholder="Search expense..."
              className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-[#0e7a28] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0b7a2a] px-3.5 text-xs font-bold text-white shadow-xs active:scale-95"
          >
            <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
            Add Expense
          </button>
        </div>

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {['ALL', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition',
                catFilter === cat
                  ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                  : 'border-slate-200 bg-white text-slate-600'
              )}
            >
              {cat === 'ALL' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Expense List */}
      <div className="space-y-2">
        {filtered.map((exp) => {
          const meta = CAT_META[exp.category] || CAT_META.Other
          return (
            <div
              key={exp.id}
              className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_3px_12px_rgba(15,23,42,0.03)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.tile}`}>
                  <i className={`${meta.icon} text-sm`} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-extrabold text-slate-900">
                    {exp.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {exp.category} · {exp.date} {exp.mode ? `· ${exp.mode}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-sm font-extrabold text-rose-600">
                  -{formatINR(exp.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(exp)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Edit expense"
                >
                  <i className="fa-regular fa-pen-to-square text-xs" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(exp.id)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                  aria-label="Delete expense"
                >
                  <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add / Edit Expense Modal */}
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
                {editingId ? 'Edit Expense' : 'Add Store Expense'}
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
                placeholder="Expense Name (e.g., Shop Rent, Electricity) *"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  placeholder="Amount (₹) *"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 px-3 text-sm"
                />
                <select
                  value={form.mode}
                  onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Note (Optional)"
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
              />
              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white"
              >
                {editingId ? 'Update Expense' : 'Save Expense'}
              </button>
            </div>
          </form>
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
        activeNav="expenses"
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
      activeNav="expenses"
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
