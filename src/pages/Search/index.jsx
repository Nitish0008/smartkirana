import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { ProductThumb } from '../../components/common/ProductThumb'
import { formatINR } from '../../data/dashboardMockData'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { formatQty } from '../../utils/quantity'
import { getStoreCustomers } from '../Customers/customers.service'
import { getStoreBills } from '../RecentBills/bills.service'
import { getStoreProducts } from '../Stock/stock.service'
import { getStoreSuppliers } from '../Suppliers/suppliers.service'

const SCOPES = [
  { id: 'ALL', label: 'All' },
  { id: 'PRODUCTS', label: 'Products' },
  { id: 'BILLS', label: 'Bills' },
  { id: 'CUSTOMERS', label: 'Customers' },
  { id: 'SUPPLIERS', label: 'Suppliers' },
]

export default function SearchPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId
  const prefix = session?.billPrefix || 'INV'

  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('ALL')

  const products = useMemo(() => getStoreProducts(storeId), [storeId])
  const bills = useMemo(() => getStoreBills(storeId), [storeId])
  const customers = useMemo(() => getStoreCustomers(storeId), [storeId])
  const suppliers = useMemo(() => getStoreSuppliers(storeId), [storeId])

  const q = query.trim().toLowerCase()

  const matches = useMemo(() => {
    const matchProd = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.barcode && p.barcode.includes(q))
    )
    const matchBills = bills.filter(
      (b) =>
        !q ||
        b.customer.toLowerCase().includes(q) ||
        `${prefix}-${b.id}`.toLowerCase().includes(q) ||
        (b.mobile && b.mobile.includes(q))
    )
    const matchCust = customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.mobile && c.mobile.includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q))
    )
    const matchSup = suppliers.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.mobile && s.mobile.includes(q)) ||
        (s.gstNumber && s.gstNumber.toLowerCase().includes(q))
    )
    return {
      products: matchProd,
      bills: matchBills,
      customers: matchCust,
      suppliers: matchSup,
      total:
        matchProd.length + matchBills.length + matchCust.length + matchSup.length,
    }
  }, [q, products, bills, customers, suppliers, prefix])

  const content = (
    <div className="w-full max-w-full space-y-3.5 pb-6">
      {/* Search Input Card */}
      <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.05)]">
        <div className="relative">
          <i
            className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#0e7a28]"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, bills, customers, suppliers..."
            className="h-12 w-full rounded-2xl border border-[#9fd4ab] bg-[#f6fbf7] pl-11 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0b7a2a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0b7a2a]/15"
          />
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {SCOPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScope(s.id)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition',
                scope === s.id
                  ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                  : 'border-slate-200 bg-white text-slate-600'
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="px-1 text-xs font-semibold text-slate-500">
        {q ? `${matches.total} results for "${query}"` : 'Browse everything in your store'}
      </p>

      {/* Products Results */}
      {(scope === 'ALL' || scope === 'PRODUCTS') && matches.products.length > 0 && (
        <section className="space-y-2 rounded-3xl border border-slate-100 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Products ({matches.products.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate?.('/stock', { tab: 'list' })}
              className="cursor-pointer text-[11px] font-bold text-[#0e7a28]"
            >
              Open Stock →
            </button>
          </div>
          {matches.products.slice(0, scope === 'ALL' ? 4 : 30).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigate?.('/stock', { tab: 'list' })}
              className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl bg-slate-50/70 p-2.5 text-left hover:bg-[#f2faf3]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ProductThumb item={p} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{p.name}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {p.category} · {formatQty(p.stock, p.unit)} left
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-extrabold text-slate-900">
                {formatINR(p.sellingPrice)}
              </span>
            </button>
          ))}
        </section>
      )}

      {/* Bills Results */}
      {(scope === 'ALL' || scope === 'BILLS') && matches.bills.length > 0 && (
        <section className="space-y-2 rounded-3xl border border-slate-100 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Bills ({matches.bills.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate?.('/bills')}
              className="cursor-pointer text-[11px] font-bold text-[#0e7a28]"
            >
              All Bills →
            </button>
          </div>
          {matches.bills.slice(0, scope === 'ALL' ? 4 : 30).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onNavigate?.('/bills')}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl bg-slate-50/70 px-3 py-2.5 text-left hover:bg-[#f2faf3]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{b.customer}</p>
                <p className="text-[11px] text-slate-500">
                  {prefix}-{b.id} · {b.date} · {b.mode}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-slate-900">{formatINR(b.total)}</p>
                <p className="text-[10px] font-bold text-[#0e7a28]">{b.status}</p>
              </div>
            </button>
          ))}
        </section>
      )}

      {/* Customers Results */}
      {(scope === 'ALL' || scope === 'CUSTOMERS') && matches.customers.length > 0 && (
        <section className="space-y-2 rounded-3xl border border-slate-100 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Customers ({matches.customers.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate?.('/customers')}
              className="cursor-pointer text-[11px] font-bold text-[#0e7a28]"
            >
              Open Customers →
            </button>
          </div>
          {matches.customers.slice(0, scope === 'ALL' ? 4 : 30).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onNavigate?.('/customers')}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl bg-slate-50/70 px-3 py-2.5 text-left hover:bg-[#f2faf3]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                <p className="text-[11px] text-slate-500">+91 {c.mobile}</p>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold',
                  c.dueBalance > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-[#e6f6ea] text-[#0e7a28]'
                )}
              >
                {c.dueBalance > 0 ? `Due ${formatINR(c.dueBalance)}` : 'Clear'}
              </span>
            </button>
          ))}
        </section>
      )}

      {/* Suppliers Results */}
      {(scope === 'ALL' || scope === 'SUPPLIERS') && matches.suppliers.length > 0 && (
        <section className="space-y-2 rounded-3xl border border-slate-100 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Suppliers ({matches.suppliers.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate?.('/suppliers')}
              className="cursor-pointer text-[11px] font-bold text-[#0e7a28]"
            >
              Open Suppliers →
            </button>
          </div>
          {matches.suppliers.slice(0, scope === 'ALL' ? 4 : 30).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNavigate?.('/suppliers')}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl bg-slate-50/70 px-3 py-2.5 text-left hover:bg-[#f2faf3]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{s.name}</p>
                <p className="text-[11px] text-slate-500">+91 {s.mobile}</p>
              </div>
              <span className="shrink-0 text-xs font-bold text-slate-600">
                {s.pendingPayable > 0 ? `Pay ${formatINR(s.pendingPayable)}` : 'Settled'}
              </span>
            </button>
          ))}
        </section>
      )}

      {matches.total === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <i className="fa-solid fa-magnifying-glass mb-2 text-2xl text-slate-300" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-700">No matches found</p>
          <p className="mt-1 text-xs text-slate-500">
            Try searching by product name, customer mobile, or receipt number.
          </p>
        </div>
      )}
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="search"
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="search"
      showGreeting={false}
      showBack
      onBack={() => onNavigate?.('/dashboard')}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
