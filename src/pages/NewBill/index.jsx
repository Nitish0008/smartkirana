import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { ProductThumb } from '../../components/common/ProductThumb'
import { formatINR } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import {
  formatQty,
  formatWeightDetail,
  getQuickPresets,
  isLooseUnit,
  roundMoney,
  roundQty,
} from '../../utils/quantity'
import { getNextBillNumber, saveStoreBill } from '../RecentBills/bills.service'
import { applyStockMovement, getStoreProducts } from '../Stock/stock.service'
import {
  BillReceiptModal,
  buildSmsBillUrl,
  buildWhatsAppBillUrl,
} from './components/BillReceiptModal'
import { CustomerDetailsSheet } from './components/CustomerDetailsSheet'
import { UpiPaymentModal } from './components/UpiPaymentModal'
import {
  addCustomerDue,
  addStoreCustomer,
  getStoreCustomers,
} from './customers.service'

const PAYMENT_MODES = [
  { id: 'CASH', label: 'Cash', sub: 'Pay in cash', icon: 'fa-solid fa-money-bill-wave' },
  { id: 'UPI', label: 'UPI QR', sub: 'Scan & pay', icon: 'fa-solid fa-qrcode' },
  { id: 'CREDIT', label: 'Credit', sub: 'Pay later', icon: 'fa-solid fa-clock' },
]

function NewBillHeroArt() {
  return (
    <svg viewBox="0 0 156 96" className="h-[84px] w-[136px] select-none" aria-hidden="true">
      {/* Soft shadow */}
      <ellipse cx="78" cy="86" rx="64" ry="8" fill="#064e20" opacity="0.28" />
      {/* Left yellow bag */}
      <rect x="8" y="42" width="24" height="34" rx="4" fill="#facc15" />
      <path d="M14 42 C14 33 26 33 26 42" fill="none" stroke="#eab308" strokeWidth="2.5" />
      {/* Right yellow bag */}
      <rect x="124" y="48" width="22" height="28" rx="4" fill="#fde047" />
      <path d="M129 48 C129 41 141 41 141 48" fill="none" stroke="#ca8a04" strokeWidth="2.2" />
      {/* Bill Paper */}
      <g transform="translate(36, 12) rotate(-5)">
        <rect x="0" y="0" width="48" height="68" rx="5" fill="#f8fafc" />
        <rect x="8" y="8" width="32" height="10" rx="2" fill="#e2e8f0" />
        <text x="24" y="16" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0e7a28">
          BILL
        </text>
        {[28, 39, 50].map((y) => (
          <g key={y}>
            <circle cx="10" cy={y} r="2.2" fill="#16a34a" />
            <rect x="16" y={y - 1.5} width="24" height="3" rx="1.5" fill="#cbd5e1" />
          </g>
        ))}
      </g>
      {/* POS Machine */}
      <rect x="84" y="28" width="36" height="48" rx="6" fill="#334155" />
      <rect x="90" y="34" width="24" height="14" rx="3" fill="#86efac" />
      {[54, 62, 70].map((y) =>
        [92, 100, 108].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="5" height="4" rx="1" fill="#94a3b8" />
        ))
      )}
      {/* Green Card */}
      <rect x="66" y="60" width="26" height="16" rx="3" fill="#22c55e" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  )
}

export default function NewBillPage({ onNavigate, onLogout }) {
  const { session, updateUpiDetails } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId
  const prefix = session?.billPrefix || 'INV'

  const [products, setProducts] = useState(() => getStoreProducts(storeId))
  const [customers, setCustomers] = useState(() => getStoreCustomers(storeId))
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [billNumber, setBillNumber] = useState(() => getNextBillNumber(storeId))
  const [cart, setCart] = useState([])
  const [inlineSearch, setInlineSearch] = useState('')
  const [discountType, setDiscountType] = useState('flat')
  const [discountInput, setDiscountInput] = useState('')
  const [paymentMode, setPaymentMode] = useState('CASH')
  const [paidInput, setPaidInput] = useState('')

  // Expanded loose weight calculator toggle per item
  const [expandedLooseId, setExpandedLooseId] = useState(null)

  // Sheets & Modals
  const [customerSheetOpen, setCustomerSheetOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState(null) // 'generate' | null
  const [pendingUpiRef, setPendingUpiRef] = useState('')
  const [productSheetOpen, setProductSheetOpen] = useState(false)
  const [productQuery, setProductQuery] = useState('')
  const [upiModalOpen, setUpiModalOpen] = useState(false)
  const [createdBill, setCreatedBill] = useState(null)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')

  useBodyScrollLock(productSheetOpen)

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  // Totals
  const subtotal = useMemo(
    () => roundMoney(cart.reduce((sum, item) => sum + item.qty * item.rate, 0)),
    [cart]
  )

  const discountAmount = useMemo(() => {
    const val = Number(discountInput) || 0
    if (val <= 0) return 0
    const raw = discountType === 'pct' ? (subtotal * val) / 100 : val
    return Math.min(subtotal, Math.round(raw))
  }, [discountInput, discountType, subtotal])

  const grandTotal = Math.max(0, subtotal - discountAmount)

  const effectivePaid = useMemo(() => {
    if (paymentMode === 'CREDIT') return 0
    if (paidInput === '') return grandTotal
    const val = Number(paidInput)
    return Number.isFinite(val) && val >= 0 ? val : grandTotal
  }, [paymentMode, paidInput, grandTotal])

  const actualPaidRecorded = Math.min(effectivePaid, grandTotal)
  const changeReturn =
    paymentMode === 'CASH' && effectivePaid > grandTotal
      ? effectivePaid - grandTotal
      : 0
  const dueAmount = Math.max(0, grandTotal - actualPaidRecorded)

  const billStatus =
    dueAmount === 0
      ? 'PAID'
      : actualPaidRecorded > 0
        ? 'PARTIAL'
        : 'CREDIT'

  // Inline search results
  const inlineMatches = useMemo(() => {
    const q = inlineSearch.trim().toLowerCase()
    if (!q) return []
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          (p.barcode && p.barcode.includes(q))
      )
      .slice(0, 6)
  }, [inlineSearch, products])

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q))
    )
  }, [products, productQuery])

  // Cart helpers
  const addToCart = (product) => {
    setFormError('')
    const loose = isLooseUnit(product.unit)
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id)
      if (existing) {
        const step = loose ? 0.5 : 1
        const nextQty = roundQty(existing.qty + step)
        if (nextQty > product.stock) {
          showToast(`Only ${formatQty(product.stock, product.unit)} available`)
          return prev
        }
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, qty: nextQty, amountInput: String(roundMoney(nextQty * i.rate)) }
            : i
        )
      }
      if (product.stock <= 0) {
        showToast(`"${product.name}" is out of stock`)
        return prev
      }
      const startQty = Math.min(1, roundQty(product.stock))
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          unit: product.unit,
          rate: product.sellingPrice,
          maxStock: roundQty(product.stock),
          qty: startQty,
          amountInput: String(roundMoney(startQty * product.sellingPrice)),
        },
      ]
    })
    if (loose) setExpandedLooseId(product.id)
    setInlineSearch('')
  }

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item
          const nextQty = roundQty(item.qty + delta)
          if (nextQty > item.maxStock) {
            showToast(`Only ${formatQty(item.maxStock, item.unit)} available`)
            return item
          }
          return {
            ...item,
            qty: nextQty,
            amountInput: String(roundMoney(nextQty * item.rate)),
          }
        })
        .filter((item) => item.qty > 0)
    )
  }

  const setCartQtyDirect = (productId, rawValue) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item
        if (rawValue === '') return { ...item, qty: 0, amountInput: '' }
        const parsed = roundQty(rawValue)
        if (!Number.isFinite(parsed) || parsed < 0) return item
        if (parsed > item.maxStock) {
          showToast(`Only ${formatQty(item.maxStock, item.unit)} available`)
          return {
            ...item,
            qty: item.maxStock,
            amountInput: String(roundMoney(item.maxStock * item.rate)),
          }
        }
        return {
          ...item,
          qty: parsed,
          amountInput: String(roundMoney(parsed * item.rate)),
        }
      })
    )
  }

  const setCartGramsDirect = (productId, rawSubUnit) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item
        if (rawSubUnit === '') return { ...item, qty: 0, amountInput: '' }
        const sub = Number(rawSubUnit)
        if (!Number.isFinite(sub) || sub < 0) return item
        const kgVal = roundQty(sub / 1000)
        if (kgVal > item.maxStock) {
          showToast(`Only ${formatQty(item.maxStock, item.unit)} available`)
          return {
            ...item,
            qty: item.maxStock,
            amountInput: String(roundMoney(item.maxStock * item.rate)),
          }
        }
        return {
          ...item,
          qty: kgVal,
          amountInput: String(roundMoney(kgVal * item.rate)),
        }
      })
    )
  }

  const setCartQtyByAmount = (productId, amountValue) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item
        if (amountValue === '') return { ...item, qty: 0, amountInput: '' }
        const amount = Number(amountValue)
        if (!Number.isFinite(amount) || amount < 0) return item
        if (!item.rate || item.rate <= 0) return { ...item, amountInput: amountValue }
        const calcQty = roundQty(amount / item.rate)
        if (calcQty > item.maxStock) {
          const maxAmt = roundMoney(item.maxStock * item.rate)
          showToast(`Max available is ${formatQty(item.maxStock, item.unit)} (${formatINR(maxAmt)})`)
          return { ...item, qty: item.maxStock, amountInput: String(maxAmt) }
        }
        return { ...item, qty: calcQty, amountInput: amountValue }
      })
    )
  }

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }

  // Finalize Bill & optionally launch WhatsApp / SMS
  const finalizeBill = ({ customerObj, upiRef = '', sendChannel = 'none' }) => {
    const activeCustomer = customerObj ?? selectedCustomer
    const activeDue = Math.max(0, grandTotal - actualPaidRecorded)

    if (activeDue > 0 && !activeCustomer?.name) {
      setFormError('Select or add a customer for Credit / Partial payment.')
      setPendingAction('generate')
      setPendingUpiRef(upiRef)
      setCustomerSheetOpen(true)
      return
    }

    const { bill } = saveStoreBill(storeId, {
      id: billNumber,
      customerId: activeCustomer?.id || '',
      customer: activeCustomer?.name || 'Walk-in Customer',
      mobile: activeCustomer?.mobile || '',
      items: cart.map((i) => ({
        productId: i.productId,
        name: i.name,
        unit: i.unit,
        qty: roundQty(i.qty),
        rate: i.rate,
      })),
      subtotal,
      discount: discountAmount,
      total: grandTotal,
      paid: actualPaidRecorded,
      due: activeDue,
      mode: paymentMode,
      upiRef,
      status: billStatus,
    })

    cart.forEach((item) => {
      try {
        applyStockMovement(storeId, {
          productId: item.productId,
          type: 'OUT',
          qty: item.qty,
          note: `Sold on ${prefix}-${bill.id}`,
        })
      } catch {
        // Ignore gracefully
      }
    })

    if (activeDue > 0 && activeCustomer?.id) {
      addCustomerDue(storeId, activeCustomer.id, activeDue)
      setCustomers(getStoreCustomers(storeId))
    }

    setProducts(getStoreProducts(storeId))
    setUpiModalOpen(false)
    setCustomerSheetOpen(false)
    setPendingAction(null)
    setPendingUpiRef('')
    setCreatedBill(bill)

    // Auto-open WhatsApp or SMS Text app if chosen
    if (sendChannel === 'whatsapp') {
      window.open(buildWhatsAppBillUrl(bill, session, prefix), '_blank', 'noopener,noreferrer')
    } else if (sendChannel === 'sms') {
      window.location.href = buildSmsBillUrl(bill, session, prefix)
    }
  }

  const handlePrimaryGenerate = () => {
    if (cart.length === 0 || cart.some((i) => !i.qty || i.qty <= 0)) {
      setFormError('Please add at least one product with quantity > 0.')
      return
    }
    setFormError('')

    if (paymentMode === 'UPI' && actualPaidRecorded > 0) {
      setUpiModalOpen(true)
      return
    }

    // Open Customer Details bottom sheet matching screenshot (Skip or Send via WhatsApp/SMS!)
    setPendingAction('generate')
    setPendingUpiRef('')
    setCustomerSheetOpen(true)
  }

  const handleCustomerSheetConfirm = ({ name, mobile, channel }) => {
    let customerRecord = selectedCustomer
    if (
      !customerRecord ||
      customerRecord.name !== name ||
      customerRecord.mobile !== mobile
    ) {
      const existing = customers.find(
        (c) => (mobile && c.mobile === mobile) || c.name.toLowerCase() === name.toLowerCase()
      )
      if (existing) {
        customerRecord = { ...existing, name, mobile: mobile || existing.mobile }
      } else {
        const res = addStoreCustomer(storeId, { name, mobile })
        customerRecord = res.customer
        setCustomers(res.customers)
      }
      setSelectedCustomer(customerRecord)
    }

    if (pendingAction === 'generate') {
      finalizeBill({
        customerObj: customerRecord,
        upiRef: pendingUpiRef,
        sendChannel: channel,
      })
    } else {
      setCustomerSheetOpen(false)
      showToast(`Customer "${customerRecord.name}" selected`)
    }
  }

  const handleCustomerSheetSkip = () => {
    if (pendingAction === 'generate') {
      if (dueAmount > 0) {
        setCustomerSheetOpen(false)
        setFormError('Credit / Partial bill requires a customer name.')
        return
      }
      finalizeBill({
        customerObj: { id: '', name: 'Walk-in Customer', mobile: '' },
        upiRef: pendingUpiRef,
        sendChannel: 'none',
      })
    } else {
      setSelectedCustomer(null)
      setCustomerSheetOpen(false)
    }
  }

  const resetForNewBill = () => {
    setCreatedBill(null)
    setCart([])
    setDiscountInput('')
    setPaidInput('')
    setPaymentMode('CASH')
    setSelectedCustomer(null)
    setExpandedLooseId(null)
    setBillNumber(getNextBillNumber(storeId))
    setFormError('')
  }

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      {/* Curved Emerald Header matching Screenshot */}
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-9 pt-3.5 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="max-w-[58%]">
              <h1 className="text-[24px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                New Bill
              </h1>
              <p className="mt-1 text-[12px] leading-snug text-emerald-50/95 lg:text-sm">
                Create a sales bill, add items and collect payment
              </p>
            </div>
            <NewBillHeroArt />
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

      {formError && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid w-full min-w-0 gap-3 lg:grid-cols-12 lg:gap-4">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-3 lg:col-span-7">
          {/* Customer Dropdown Pill + "+ New Customer" */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <i
                className="fa-solid fa-user pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-600"
                aria-hidden="true"
              />
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const found = customers.find((c) => c.id === e.target.value) || null
                  setSelectedCustomer(found)
                  setFormError('')
                }}
                className="h-11 w-full min-w-0 appearance-none truncate rounded-2xl border border-slate-200 bg-white pl-8 pr-8 text-[13px] font-bold text-slate-900 shadow-xs focus:border-[#0e7a28] focus:outline-none"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.mobile ? `(${c.mobile})` : ''}
                  </option>
                ))}
              </select>
              <i
                className="fa-solid fa-chevron-down pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-500"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setPendingAction(null)
                setCustomerSheetOpen(true)
              }}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-2xl border border-[#b9e2c3] bg-[#eaf7ed] px-3 text-[12px] font-bold whitespace-nowrap text-[#0e7a28] transition active:scale-95 sm:px-3.5 sm:text-[12.5px]"
            >
              <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
              <span className="sm:hidden">Customer</span>
              <span className="hidden sm:inline">New Customer</span>
            </button>
          </div>

          {/* Scan Button + Inline Search Bar */}
          <div className="relative min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => showToast('Camera barcode scanner coming in v2!')}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-[#0b7a2a] text-white shadow-sm active:scale-95"
                aria-label="Scan barcode"
              >
                <i className="fa-solid fa-barcode text-lg" aria-hidden="true" />
              </button>

              <div className="relative min-w-0 flex-1">
                <i
                  className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={inlineSearch}
                  onChange={(e) => setInlineSearch(e.target.value)}
                  placeholder="Search item, SKU or barcode..."
                  className="h-11 w-full min-w-0 rounded-2xl border border-[#8acb9a] bg-white pl-10 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#0b7a2a] focus:outline-none focus:ring-2 focus:ring-[#0b7a2a]/15"
                />
              </div>
            </div>

            {inlineMatches.length > 0 && (
              <div className="absolute inset-x-0 top-13 z-30 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {inlineMatches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToCart(p)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl p-2 text-left hover:bg-[#f2faf3]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ProductThumb item={p} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {formatINR(p.sellingPrice)}/{p.unit} · {formatQty(p.stock, p.unit)} left
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#e6f6ea] px-2.5 py-1 text-[11px] font-bold text-[#0e7a28]">
                      + Add
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bill Items Card (100% Responsive - Zero Horizontal Overflow) */}
          <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="truncate text-[14.5px] font-extrabold text-slate-900 sm:text-[15px]">
                Bill Items ({cart.length})
              </h2>
              <button
                type="button"
                onClick={() => setProductSheetOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-[#e8f6eb] px-3 py-1.5 text-[11.5px] font-bold text-[#0e7a28] active:scale-95"
              >
                <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
                Add Product
              </button>
            </div>

            {cart.length === 0 ? (
              <button
                type="button"
                onClick={() => setProductSheetOpen(true)}
                className="flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-slate-200 bg-slate-50/60 px-4 py-7 text-center hover:border-[#0e7a28]"
              >
                <i className="fa-solid fa-cart-plus mb-2 text-2xl text-[#0e7a28]" aria-hidden="true" />
                <p className="text-sm font-bold text-slate-800">No items added yet</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Search above or tap to pick products from inventory
                </p>
              </button>
            ) : (
              <div className="divide-y divide-slate-100">
                {cart.map((item) => {
                  const loose = isLooseUnit(item.unit)
                  const step = loose ? 0.25 : 1
                  const presets = getQuickPresets(item.unit)
                  const isExpanded = expandedLooseId === item.productId

                  return (
                    <div key={item.productId} className="min-w-0 py-3 first:pt-1 last:pb-1">
                      {/* Row 1: Thumb + Name/Meta + Trash (always fits cleanly) */}
                      <div className="flex min-w-0 items-start gap-2.5">
                        <ProductThumb item={item} size="sm" />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13.5px] font-extrabold leading-tight text-slate-900">
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {formatQty(item.maxStock, item.unit)} available ·{' '}
                                <span className="font-bold text-slate-700">
                                  {formatINR(item.rate)}
                                </span>
                                /{item.unit}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId)}
                              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                              aria-label={`Remove ${item.name}`}
                            >
                              <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
                            </button>
                          </div>

                          {/* Row 2: Loose calc toggle + Qty Stepper + Line Total */}
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="inline-flex items-center gap-1 rounded-full bg-[#f1f9f3] p-0.5 ring-1 ring-[#d7eedc]">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, -step)}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#0e7a28] shadow-xs active:scale-95"
                                  aria-label="Decrease qty"
                                >
                                  <i className="fa-solid fa-minus text-[10px]" aria-hidden="true" />
                                </button>
                                <span className="min-w-[34px] px-1 text-center text-[12px] font-extrabold text-slate-900">
                                  {loose ? formatQty(item.qty, item.unit) : item.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, step)}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#0b7a2a] text-white shadow-xs active:scale-95"
                                  aria-label="Increase qty"
                                >
                                  <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
                                </button>
                              </div>

                              {loose && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedLooseId(isExpanded ? null : item.productId)
                                  }
                                  className="cursor-pointer rounded-full border border-[#cbe8d1] bg-[#edf8ef] px-2 py-1 text-[10px] font-bold text-[#0e7a28]"
                                >
                                  {isExpanded ? 'Hide g/₹' : 'g / ₹ calc'}
                                </button>
                              )}
                            </div>

                            <p className="text-[14.5px] font-extrabold text-slate-900">
                              {formatINR(roundMoney(item.qty * item.rate))}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Expandable 2-Way Grams ⇄ ₹ Amount Calculator for loose items */}
                      {loose && isExpanded && (
                        <div className="mt-2.5 space-y-2 rounded-2xl border border-[#dceee0] bg-[#f4fbf5] p-2.5">
                          <div className="flex flex-wrap gap-1.5">
                            {presets.map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                disabled={preset.qty > item.maxStock}
                                onClick={() => setCartQtyDirect(item.productId, preset.qty)}
                                className={cn(
                                  'cursor-pointer rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold transition disabled:opacity-40',
                                  item.qty === preset.qty
                                    ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                                    : 'border-[#cbe8d1] bg-white text-[#0e7a28]'
                                )}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>

                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                            <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-white px-2.5">
                              <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                placeholder="500"
                                value={item.qty > 0 ? Math.round(item.qty * 1000) : ''}
                                onChange={(e) => setCartGramsDirect(item.productId, e.target.value)}
                                className="w-full bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none"
                              />
                              <span className="ml-1 text-[10px] font-bold text-[#0e7a28]">
                                {item.unit === 'kg' ? 'g' : 'ml'}
                              </span>
                            </div>
                            <i className="fa-solid fa-right-left text-[10px] text-[#0e7a28]" />
                            <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-white px-2.5">
                              <span className="mr-1 text-xs font-bold text-slate-400">₹</span>
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                placeholder="100"
                                value={
                                  item.amountInput !== undefined
                                    ? item.amountInput
                                    : item.qty > 0
                                      ? roundMoney(item.qty * item.rate)
                                      : ''
                                }
                                onChange={(e) => setCartQtyByAmount(item.productId, e.target.value)}
                                className="w-full bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none"
                              />
                            </div>
                          </div>

                          <p className="text-[10.5px] font-semibold text-[#0b6f24]">
                            {formatWeightDetail(item.qty, item.unit)} × {formatINR(item.rate)}/
                            {item.unit} ={' '}
                            <strong>{formatINR(roundMoney(item.qty * item.rate))}</strong>
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Bill Summary + Payment */}
        <div className="min-w-0 space-y-3 lg:col-span-5">
          {/* Bill Summary Card matching screenshot */}
          <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
            <h2 className="mb-3 flex items-center gap-2 text-[14px] font-extrabold text-[#0b6f24]">
              <i className="fa-solid fa-list-check text-sm" aria-hidden="true" />
              Bill Summary
            </h2>

            <div className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal ({cart.length} items)</span>
                <span className="font-extrabold text-slate-900">{formatINR(subtotal)}</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-slate-600">
                <span>Discount</span>
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setDiscountType('flat')}
                      className={cn(
                        'cursor-pointer rounded-md px-2 py-0.5',
                        discountType === 'flat'
                          ? 'bg-white text-[#0e7a28] shadow-xs'
                          : 'text-slate-500'
                      )}
                    >
                      ₹
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountType('pct')}
                      className={cn(
                        'cursor-pointer rounded-md px-2 py-0.5',
                        discountType === 'pct'
                          ? 'bg-white text-[#0e7a28] shadow-xs'
                          : 'text-slate-500'
                      )}
                    >
                      %
                    </button>
                  </div>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    placeholder="0"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    className="h-8 w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-right text-xs font-bold text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-xs font-semibold text-[#0e7a28]">
                  <span>Discount Applied</span>
                  <span>- {formatINR(discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between rounded-2xl bg-[#eaf6ec] px-4 py-3">
                <span className="text-[15px] font-extrabold text-[#0b6f24]">Grand Total</span>
                <span className="text-[22px] font-extrabold text-[#0b6f24]">
                  {formatINR(grandTotal)}
                </span>
              </div>
            </div>
          </section>

          {/* Payment Method Card */}
          <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
            <h2 className="mb-3 text-[13.5px] font-extrabold text-slate-900">
              Payment Method
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPaymentMode(m.id)
                    if (m.id === 'CREDIT') setPaidInput('0')
                    else setPaidInput('')
                    setFormError('')
                  }}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] px-2 py-2.5 text-center transition',
                    paymentMode === m.id
                      ? 'border-[#0b7a2a] bg-[#eff8f1] text-[#0e7a28]'
                      : 'border-slate-200 bg-slate-50/70 text-slate-600'
                  )}
                >
                  <i className={`${m.icon} text-base`} aria-hidden="true" />
                  <span className="mt-1 text-xs font-extrabold">{m.label}</span>
                  <span className="text-[9.5px] opacity-80">{m.sub}</span>
                </button>
              ))}
            </div>

            {paymentMode !== 'CREDIT' && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    {paymentMode === 'CASH' ? 'Cash Received (₹)' : 'UPI Amount (₹)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setPaidInput(String(grandTotal))}
                    className="cursor-pointer rounded-full bg-[#e6f6ea] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0e7a28]"
                  >
                    Full {formatINR(grandTotal)}
                  </button>
                </div>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  placeholder={String(grandTotal)}
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-extrabold text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                />
                {changeReturn > 0 && (
                  <p className="rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
                    Change to Return: {formatINR(changeReturn)}
                  </p>
                )}
                {dueAmount > 0 && (
                  <p className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                    Remaining Due (Partial): {formatINR(dueAmount)}
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handlePrimaryGenerate}
              className="mt-4 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-[15px] font-extrabold text-white shadow-[0_8px_22px_rgba(12,122,38,0.28)] transition active:scale-[0.99]"
            >
              <i
                className={`fa-solid ${
                  paymentMode === 'UPI' && actualPaidRecorded > 0 ? 'fa-qrcode' : 'fa-check'
                }`}
                aria-hidden="true"
              />
              {paymentMode === 'UPI' && actualPaidRecorded > 0
                ? `Show UPI QR · ${formatINR(actualPaidRecorded)}`
                : `Generate Bill · ${formatINR(grandTotal)}`}
            </button>
          </section>
        </div>
      </div>

      {/* Product Picker Sheet (Fixed Header + Scrollable List + Fixed Footer above Bottom Nav) */}
      {productSheetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setProductSheetOpen(false)}
        >
          <div
            className="flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Fixed Header + Search */}
            <div className="shrink-0 border-b border-slate-100 px-4 pb-3 pt-3">
              <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Add Products
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Tap + Add or adjust qty · {products.length} items in stock
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProductSheetOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
                  aria-label="Close products"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true" />
                </button>
              </div>

              <div className="relative">
                <i
                  className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search item name, SKU or category..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3.5 text-sm focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Independently Scrollable Product List */}
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain touch-pan-y px-4 py-3">
              {filteredProducts.length === 0 ? (
                <p className="py-10 text-center text-xs font-medium text-slate-500">
                  No products match &ldquo;{productQuery}&rdquo;
                </p>
              ) : (
                filteredProducts.map((p) => {
                  const inCart = cart.find((i) => i.productId === p.id)
                  const out = p.stock <= 0
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProductThumb item={p} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            <strong className="text-slate-900">
                              {formatINR(p.sellingPrice)}
                            </strong>
                            /{p.unit} ·{' '}
                            <span className={out ? 'font-bold text-rose-600' : ''}>
                              {out
                                ? 'Out of stock'
                                : `${formatQty(p.stock, p.unit)} left`}
                            </span>
                          </p>
                        </div>
                      </div>

                      {inCart ? (
                        <div className="inline-flex shrink-0 items-center rounded-full border border-[#cbe8d1] bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(p.id, isLooseUnit(p.unit) ? -0.25 : -1)
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#0e7a28]"
                          >
                            <i className="fa-solid fa-minus text-[10px]" />
                          </button>
                          <span className="min-w-[38px] px-1 text-center text-[11px] font-extrabold">
                            {formatQty(inCart.qty, p.unit)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(p.id, isLooseUnit(p.unit) ? 0.25 : 1)
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#0b7a2a] text-white"
                          >
                            <i className="fa-solid fa-plus text-[10px]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={out}
                          onClick={() => addToCart(p)}
                          className="shrink-0 cursor-pointer rounded-full bg-[#0b7a2a] px-3.5 py-1.5 text-xs font-bold text-white disabled:bg-slate-300"
                        >
                          + Add
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </div>

            {/* Fixed Bottom Done Footer */}
            <div className="safe-bottom shrink-0 border-t border-slate-100 bg-white px-4 pt-3">
              <button
                type="button"
                onClick={() => setProductSheetOpen(false)}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(12,122,38,0.25)]"
              >
                <i className="fa-solid fa-check" aria-hidden="true" />
                Done ({cart.length} items · {formatINR(subtotal)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exact Customer Details Bottom Sheet (Contact Picker + WhatsApp / SMS Text) */}
      <CustomerDetailsSheet
        open={customerSheetOpen}
        initialCustomer={selectedCustomer}
        onClose={() => {
          setCustomerSheetOpen(false)
          setPendingAction(null)
        }}
        onSkip={handleCustomerSheetSkip}
        onConfirm={handleCustomerSheetConfirm}
      />

      {/* Store Owner Scannable UPI QR Modal */}
      <UpiPaymentModal
        open={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        store={session}
        amount={actualPaidRecorded}
        billNumber={billNumber}
        billPrefix={prefix}
        onSaveUpi={(data) => {
          updateUpiDetails(data)
          showToast(
            data.upiQrImage
              ? 'Merchant QR image saved!'
              : 'Store UPI ID saved! QR code ready.'
          )
        }}
        onConfirmPaid={(ref) => {
          setUpiModalOpen(false)
          setPendingAction('generate')
          setPendingUpiRef(ref)
          setCustomerSheetOpen(true)
        }}
      />

      {/* Receipt Modal with WhatsApp + SMS Text + Print/PDF */}
      <BillReceiptModal
        bill={createdBill}
        store={session}
        billPrefix={prefix}
        onClose={resetForNewBill}
        onNewBill={resetForNewBill}
        onViewBills={() => {
          setCreatedBill(null)
          onNavigate?.('/bills')
        }}
      />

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
        activeNav="new-bill"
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
      activeNav="new-bill"
      showGreeting={false}
      showBack
      onBack={() => onNavigate?.('/dashboard')}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={(label) => showToast(`${label} module is coming next!`)}
      onQuickBill={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      {content}
    </MobileShellLayout>
  )
}
