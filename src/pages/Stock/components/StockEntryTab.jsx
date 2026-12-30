import { useEffect, useMemo, useState } from 'react'
import { ProductThumb } from '../../../components/common/ProductThumb'
import { formatINR } from '../../../data/dashboardMockData'
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock'
import { cn } from '../../../utils/cn'

const MODES = [
  {
    id: 'IN',
    title: 'Stock In',
    sub: '(Add Stock)',
    icon: 'fa-solid fa-download',
    activeClass: 'border-[#0b7a2a] bg-[#eff8f1] text-[#0e7a28] shadow-xs',
  },
  {
    id: 'OUT',
    title: 'Stock Out',
    sub: '(Remove Stock)',
    icon: 'fa-solid fa-arrow-up',
    activeClass: 'border-rose-500 bg-rose-50 text-rose-700 shadow-xs',
  },
  {
    id: 'ADJUST',
    title: 'Adjust',
    sub: '(Correct Stock)',
    icon: 'fa-solid fa-sliders',
    activeClass: 'border-amber-500 bg-amber-50 text-amber-700 shadow-xs',
  },
]

const HISTORY_BADGES = {
  IN: 'bg-[#e6f6ea] text-[#0e7a28]',
  OUT: 'bg-rose-50 text-rose-700',
  ADJUST: 'bg-amber-50 text-amber-700',
}

export function StockEntryTab({
  products,
  movements,
  preselectedProductId,
  onSubmitMovement,
}) {
  const [type, setType] = useState('IN')
  const [productId, setProductId] = useState(
    preselectedProductId || products[0]?.id || ''
  )
  const [qty, setQty] = useState('10')
  const [unitCost, setUnitCost] = useState(() =>
    products[0] ? String(products[0].purchasePrice) : ''
  )
  const [supplier, setSupplier] = useState('')
  const [invoiceNo, setInvoiceNo] = useState('')
  const [entryDate, setEntryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')

  useBodyScrollLock(pickerOpen)

  useEffect(() => {
    if (preselectedProductId) {
      setProductId(preselectedProductId)
      setType('IN')
      const prod = products.find((p) => p.id === preselectedProductId)
      if (prod) setUnitCost(String(prod.purchasePrice))
    }
  }, [preselectedProductId, products])

  const selectedProduct = products.find((p) => p.id === productId) || products[0] || null

  const filteredPickerProducts = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }, [products, pickerQuery])

  const numericQty = qty === '' ? null : Number(qty)
  let previewStock = selectedProduct?.stock ?? 0
  if (selectedProduct && numericQty !== null && Number.isFinite(numericQty)) {
    if (type === 'IN') previewStock = Math.round((selectedProduct.stock + numericQty) * 1000) / 1000
    if (type === 'OUT') previewStock = Math.round(Math.max(0, selectedProduct.stock - numericQty) * 1000) / 1000
    if (type === 'ADJUST') previewStock = Math.round(Math.max(0, numericQty) * 1000) / 1000
  }

  const effectiveCost =
    unitCost !== '' ? Number(unitCost) : selectedProduct?.purchasePrice || 0
  const totalCost = type === 'IN' && numericQty ? numericQty * effectiveCost : 0

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    if (!selectedProduct) {
      setError('Please select a product first.')
      return
    }
    try {
      onSubmitMovement?.({
        productId: selectedProduct.id,
        type,
        qty,
        unitCost,
        supplier,
        invoiceNo,
        entryDate,
        note,
      })
      setQty('')
      setSupplier('')
      setInvoiceNo('')
      setNote('')
    } catch (err) {
      setError(err.message || 'Could not update stock.')
    }
  }

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-4 lg:space-y-0">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-3.5 rounded-[26px] border border-white/80 bg-white p-4 shadow-[0_8px_28px_rgba(15,45,25,0.06)] sm:p-5 lg:col-span-7"
      >
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setType(m.id)
                setError('')
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-[1.5px] px-2 py-2.5 text-center transition',
                type === m.id
                  ? m.activeClass
                  : 'border-slate-200/80 bg-slate-50/70 text-slate-600 hover:bg-slate-100'
              )}
            >
              <i className={`${m.icon} text-sm`} aria-hidden="true" />
              <span className="mt-1 text-[12px] font-extrabold leading-tight">
                {m.title}
              </span>
              <span className="text-[10px] font-medium opacity-80">{m.sub}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[12.5px] font-extrabold text-slate-800">
            Select Product <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 text-left shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition hover:border-[#0e7a28]"
          >
            {selectedProduct ? (
              <div className="flex min-w-0 items-center gap-3">
                <ProductThumb item={selectedProduct} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-extrabold text-slate-900">
                    {selectedProduct.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    SKU: {selectedProduct.sku} | Current Stock:{' '}
                    <strong className="text-[#0e7a28]">
                      {selectedProduct.stock} {selectedProduct.unit}
                    </strong>
                  </p>
                </div>
              </div>
            ) : (
              <span className="text-sm text-slate-400">Choose a product...</span>
            )}
            <i
              className="fa-solid fa-chevron-down mr-1 shrink-0 text-xs text-slate-500"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[12px] font-extrabold text-slate-800">
              {type === 'ADJUST'
                ? `New Qty (${selectedProduct?.unit || 'pcs'})`
                : `Quantity (${selectedProduct?.unit || 'pcs'})`}{' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <i
                className="fa-solid fa-cubes pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-hidden="true"
              />
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min={type === 'ADJUST' ? 0 : 0.001}
                value={qty}
                onChange={(e) => {
                  setQty(e.target.value)
                  setError('')
                }}
                placeholder="Enter qty"
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-9 pr-3 text-sm font-bold text-slate-900 focus:border-[#0e7a28] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-extrabold text-slate-800">
              Purchase Price / Unit (₹)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                placeholder="0"
                disabled={type !== 'IN'}
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-8 pr-3 text-sm font-bold text-slate-900 focus:border-[#0e7a28] focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>
        </div>

        {selectedProduct && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#d6ecd9] bg-[#eef8f0] px-3.5 py-3">
            <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#0b6f24]">
              <i className="fa-solid fa-layer-group text-sm" aria-hidden="true" />
              <span>Stock Update</span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="text-right leading-tight">
                <p className="text-[10px] font-medium text-slate-500">Current Stock</p>
                <p className="text-[13.5px] font-extrabold text-slate-900">
                  {selectedProduct.stock} {selectedProduct.unit}
                </p>
              </div>
              <i className="fa-solid fa-arrow-right text-xs text-[#0e7a28]" aria-hidden="true" />
              <div className="text-right leading-tight">
                <p className="text-[10px] font-medium text-slate-500">After Entry</p>
                <p className="text-[13.5px] font-extrabold text-[#0e7a28]">
                  {previewStock} {selectedProduct.unit}
                </p>
              </div>
            </div>
          </div>
        )}

        {totalCost > 0 && (
          <p className="text-right text-[11.5px] font-bold text-[#0e7a28]">
            Estimated Purchase Value: {formatINR(totalCost)}
          </p>
        )}

        <div className="space-y-1">
          <label className="text-[12px] font-extrabold text-slate-800">
            Supplier Name <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <div className="relative">
            <i
              className="fa-solid fa-truck pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="e.g., Metro Distributors"
              className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[12px] font-extrabold text-slate-800">
            Invoice / Bill No. <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <div className="relative">
            <i
              className="fa-solid fa-file-invoice pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              placeholder="e.g., SUP-4082"
              className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[12px] font-extrabold text-slate-800">
              Entry Date
            </label>
            <div className="relative">
              <i
                className="fa-regular fa-calendar pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-hidden="true"
              />
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-9 pr-3 text-[12.5px] font-semibold text-slate-900 focus:border-[#0e7a28] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-extrabold text-slate-800">
              Note / Reason
            </label>
            <div className="relative">
              <i
                className="fa-regular fa-note-sticky pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Monthly restock"
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-9 pr-3 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-[15px] font-extrabold text-white shadow-[0_8px_22px_rgba(12,122,38,0.28)] transition active:scale-[0.99]"
        >
          <i className="fa-solid fa-check" aria-hidden="true" />
          Save Stock Entry
        </button>
      </form>

      <section className="rounded-[26px] border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5 lg:col-span-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Stock History</h2>
            <p className="text-xs text-slate-500">Latest inward &amp; outward logs</p>
          </div>
          <span className="rounded-full bg-[#ebf7ed] px-2.5 py-0.5 text-[11px] font-bold text-[#0e7a28]">
            {movements.length} logs
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {movements.slice(0, 6).map((mov) => (
            <div key={mov.id} className="flex items-start justify-between gap-2 py-2.5 first:pt-1">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      HISTORY_BADGES[mov.type]
                    )}
                  >
                    {mov.type === 'IN'
                      ? `+${mov.qty} IN`
                      : mov.type === 'OUT'
                        ? `-${mov.qty} OUT`
                        : `ADJ ${mov.newStock}`}
                  </span>
                  <p className="truncate text-xs font-bold text-slate-900">
                    {mov.productName}
                  </p>
                </div>
                <p className="mt-1 truncate text-[11px] text-slate-500">
                  {mov.previousStock} → <strong>{mov.newStock}</strong>
                  {mov.supplier ? ` · ${mov.supplier}` : ''}
                  {mov.note ? ` · ${mov.note}` : ''}
                </p>
              </div>
              <div className="shrink-0 text-right text-[10.5px] text-slate-500">
                {mov.type === 'IN' && mov.totalCost > 0 && (
                  <p className="font-bold text-slate-800">{formatINR(mov.totalCost)}</p>
                )}
                <p>{mov.entryDate || mov.createdAt?.slice(0, 10)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {pickerOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="safe-bottom flex max-h-[84dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 border-b border-slate-100 px-4 pb-3 pt-3">
              <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">
                  Select Product
                </h3>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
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
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search product or SKU..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain touch-pan-y px-4 py-3">
              {filteredPickerProducts.map((p) => {
                const isSelected = selectedProduct?.id === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setProductId(p.id)
                      setUnitCost(String(p.purchasePrice))
                      setPickerOpen(false)
                      setPickerQuery('')
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition',
                      isSelected
                        ? 'border-[#0b7a2a] bg-[#eff8f1]'
                        : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100'
                    )}
                  >
                    <ProductThumb item={p} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {p.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        SKU: {p.sku} · {formatINR(p.purchasePrice)} buy
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#0e7a28] shadow-xs">
                      {p.stock} {p.unit}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
