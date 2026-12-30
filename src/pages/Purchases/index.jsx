import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { ProductThumb } from '../../components/common/ProductThumb'
import { formatINR } from '../../data/dashboardMockData'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { formatQty, roundMoney } from '../../utils/quantity'
import { getStoreProducts } from '../Stock/stock.service'
import { getStoreSuppliers } from '../Suppliers/suppliers.service'
import { getStorePurchases, saveStorePurchase } from './purchases.service'

function PurchasesHeroArt() {
  return (
    <svg viewBox="0 0 132 92" className="h-[78px] w-[112px] select-none" aria-hidden="true">
      <ellipse cx="66" cy="84" rx="48" ry="6" fill="#064e20" opacity="0.28" />
      <rect x="26" y="42" width="44" height="34" rx="5" fill="#f3c995" />
      <rect x="44" y="42" width="8" height="16" fill="#d39650" />
      <rect x="58" y="24" width="44" height="34" rx="5" fill="#e5b06e" />
      <rect x="76" y="24" width="8" height="16" fill="#c98b44" />
      <circle cx="96" cy="64" r="14" fill="#22c55e" stroke="#ffffff" strokeWidth="2.5" />
      <path d="M96 57 V71 M89 64 H103" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}

export default function PurchasesPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId

  const [purchases, setPurchases] = useState(() => getStorePurchases(storeId))
  const [products, setProducts] = useState(() => getStoreProducts(storeId))
  const suppliers = useMemo(() => getStoreSuppliers(storeId), [storeId])

  const [tab, setTab] = useState('history') // 'history' | 'new'
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || '')
  const [invoiceNo, setInvoiceNo] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [pickProdId, setPickProdId] = useState(products[0]?.id || '')
  const [pickQty, setPickQty] = useState('10')
  const [pickRate, setPickRate] = useState(() =>
    products[0] ? String(products[0].purchasePrice) : ''
  )
  const [cart, setCart] = useState([])
  const [paidInput, setPaidInput] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  const todayStr = new Date().toISOString().slice(0, 10)
  const kpis = useMemo(() => {
    const todayTotal = purchases
      .filter((p) => p.date === todayStr)
      .reduce((s, p) => s + (p.total || 0), 0)
    const monthTotal = purchases.reduce((s, p) => s + (p.total || 0), 0)
    const pendingTotal = purchases.reduce((s, p) => s + (p.due || 0), 0)
    return { todayTotal, monthTotal, orders: purchases.length, pendingTotal }
  }, [purchases, todayStr])

  const purchaseTotal = useMemo(
    () => roundMoney(cart.reduce((sum, it) => sum + it.qty * it.rate, 0)),
    [cart]
  )

  const handleAddLine = () => {
    const prod = products.find((p) => p.id === pickProdId)
    if (!prod) return
    const qty = Number(pickQty)
    const rate = Number(pickRate)
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Quantity must be greater than 0')
      return
    }
    if (!Number.isFinite(rate) || rate < 0) {
      setError('Enter a valid purchase price')
      return
    }
    setError('')
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id)
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, qty: i.qty + qty, rate } : i
        )
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          category: prod.category,
          unit: prod.unit,
          qty,
          rate,
        },
      ]
    })
  }

  const handleSavePurchase = (e) => {
    e.preventDefault()
    if (!supplierId) {
      setError('Please select a supplier')
      return
    }
    if (cart.length === 0) {
      setError('Add at least one product to record this purchase')
      return
    }
    const sup = suppliers.find((s) => s.id === supplierId)
    const paid = paidInput === '' ? purchaseTotal : Number(paidInput)
    const res = saveStorePurchase(storeId, {
      supplierId,
      supplierName: sup?.name || 'Supplier',
      invoiceNo,
      date,
      items: cart,
      paid,
      note,
    })
    setPurchases(res.purchases)
    setProducts(getStoreProducts(storeId))
    setCart([])
    setInvoiceNo('')
    setPaidInput('')
    setNote('')
    setError('')
    setTab('history')
    showToast(`Purchase ${res.purchase.id} saved — stock updated automatically!`)
  }

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-9 pt-4 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 max-w-[60%]">
              <h1 className="text-[23px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                Purchases
              </h1>
              <p className="mt-1 text-[12px] leading-snug text-emerald-50/95 lg:text-sm">
                Record supplier stock arrivals &amp; auto-update inventory
              </p>
            </div>
            <PurchasesHeroArt />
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

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2 min-[375px]:grid-cols-4 sm:gap-3">
        <div className="rounded-2xl border border-[#d3eedb] bg-gradient-to-b from-[#eefbf1] to-[#e4f7e8] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-[#0e7a28] sm:text-xs">Today</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-slate-900 sm:text-xl">
            {formatINR(kpis.todayTotal)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#d5e7ff] bg-gradient-to-b from-[#f0f7ff] to-[#e5f1ff] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-sky-700 sm:text-xs">Total Value</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-slate-900 sm:text-xl">
            {formatINR(kpis.monthTotal)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dafd] bg-gradient-to-b from-[#f6f2ff] to-[#eee8ff] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-violet-700 sm:text-xs">Orders</p>
          <p className="mt-0.5 text-[16px] font-extrabold text-slate-900 sm:text-xl">{kpis.orders}</p>
        </div>
        <div className="rounded-2xl border border-[#fde7c6] bg-gradient-to-b from-[#fff9ee] to-[#fff2dc] p-2.5 sm:p-3.5">
          <p className="text-[10px] font-semibold text-amber-700 sm:text-xs">Payable</p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold text-amber-800 sm:text-xl">
            {formatINR(kpis.pendingTotal)}
          </p>
        </div>
      </div>

      {/* 2-Tab Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200/80 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('history')}
          className={cn(
            'h-10 cursor-pointer rounded-xl text-xs font-bold transition',
            tab === 'history' ? 'bg-[#0b7a2a] text-white' : 'text-slate-600'
          )}
        >
          <i className="fa-solid fa-clock-rotate-left mr-1.5" aria-hidden="true" />
          Purchase History
        </button>
        <button
          type="button"
          onClick={() => setTab('new')}
          className={cn(
            'h-10 cursor-pointer rounded-xl text-xs font-bold transition',
            tab === 'new' ? 'bg-[#0b7a2a] text-white' : 'text-slate-600'
          )}
        >
          <i className="fa-solid fa-plus mr-1.5" aria-hidden="true" />
          New Purchase
        </button>
      </div>

      {/* History Tab */}
      {tab === 'history' && (
        <div className="space-y-2.5">
          {purchases.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">
                    {p.supplierName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {p.invoiceNo || p.id} · {p.date}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-extrabold text-slate-900">{formatINR(p.total)}</p>
                  <span
                    className={cn(
                      'inline-block rounded-full px-2 py-0.5 text-[10px] font-bold',
                      p.status === 'PAID'
                        ? 'bg-[#e6f6ea] text-[#0e7a28]'
                        : 'bg-amber-100 text-amber-800'
                    )}
                  >
                    {p.status}
                  </span>
                </div>
              </div>

              <div className="mt-2 rounded-xl bg-slate-50/80 px-3 py-2 text-[11px] text-slate-600">
                {p.items.map((it) => `${it.name} (${formatQty(it.qty, it.unit)} @ ${formatINR(it.rate)})`).join(', ')}
              </div>
              {p.due > 0 && (
                <p className="mt-1.5 text-[11px] font-bold text-amber-700">
                  Paid {formatINR(p.paid)} · Pending Payable {formatINR(p.due)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Purchase Tab */}
      {tab === 'new' && (
        <form
          onSubmit={handleSavePurchase}
          className="space-y-3.5 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)]"
        >
          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Select Supplier *</label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold focus:border-[#0e7a28] focus:outline-none"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Invoice No. (Optional)"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
            />
          </div>

          {/* Add Product Line */}
          <div className="space-y-2 rounded-2xl border border-[#d6ecd9] bg-[#f4fbf5] p-3">
            <p className="text-xs font-extrabold text-[#0b6f24]">Add Product to Purchase</p>
            <select
              value={pickProdId}
              onChange={(e) => {
                setPickProdId(e.target.value)
                const found = products.find((p) => p.id === e.target.value)
                if (found) setPickRate(String(found.purchasePrice))
              }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.stock} {p.unit} in stock)
                </option>
              ))}
            </select>
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                placeholder="Qty"
                value={pickQty}
                onChange={(e) => setPickQty(e.target.value)}
                className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"
              />
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="Buy ₹"
                value={pickRate}
                onChange={(e) => setPickRate(e.target.value)}
                className="h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"
              />
              <button
                type="button"
                onClick={handleAddLine}
                className="h-10 shrink-0 cursor-pointer rounded-xl bg-[#0b7a2a] px-3.5 text-xs font-bold text-white"
              >
                + Add
              </button>
            </div>
          </div>

          {/* Purchase Cart Items */}
          {cart.length > 0 && (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70 px-3">
              {cart.map((it) => (
                <div key={it.productId} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <ProductThumb item={it} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{it.name}</p>
                      <p className="text-[10.5px] text-slate-500">
                        {formatQty(it.qty, it.unit)} × {formatINR(it.rate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {formatINR(roundMoney(it.qty * it.rate))}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCart((p) => p.filter((x) => x.productId !== it.productId))}
                      className="cursor-pointer text-rose-500"
                    >
                      <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between rounded-2xl bg-[#eaf6ec] px-4 py-3 text-sm font-extrabold text-[#0b6f24]">
            <span>Total Purchase Cost</span>
            <span className="text-lg">{formatINR(purchaseTotal)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              inputMode="decimal"
              placeholder={`Paid (Full ${purchaseTotal})`}
              value={paidInput}
              onChange={(e) => setPaidInput(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold"
            />
            <input
              type="text"
              placeholder="Note (Optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="h-12 w-full cursor-pointer rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-sm font-extrabold text-white shadow-sm"
          >
            <i className="fa-solid fa-check mr-1.5" aria-hidden="true" />
            Save Purchase &amp; Add to Stock
          </button>
        </form>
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
        activeNav="purchases"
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
      activeNav="purchases"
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
