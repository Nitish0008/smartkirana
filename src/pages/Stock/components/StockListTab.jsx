import { useMemo, useState } from 'react'
import { ProductThumb } from '../../../components/common/ProductThumb'
import { formatINR } from '../../../data/dashboardMockData'
import { cn } from '../../../utils/cn'
import { getStockStatus, PRODUCT_CATEGORIES } from '../stock.service'

const FILTERS = [
  { id: 'ALL', label: 'All Items' },
  { id: 'OK', label: 'In Stock' },
  { id: 'LOW', label: 'Low Stock' },
  { id: 'OUT', label: 'Out of Stock' },
]

const STATUS_BADGES = {
  OK: { label: 'In Stock', className: 'bg-[#e3f6e7] text-[#0e7a28]' },
  LOW: { label: 'Low Stock', className: 'bg-[#fff0d9] text-[#c26d0b]' },
  OUT: { label: 'Out of Stock', className: 'bg-[#fde5ea] text-[#d11e4c]' },
}

export function StockListTab({
  products,
  onQuickStockIn,
  onEditItem,
  onDeleteItem,
  onAddNew,
  onScanNotice,
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [showCategories, setShowCategories] = useState(false)
  const [openMenuId, setOpenMenuId] = useState(null)

  const stats = useMemo(() => {
    return products.reduce(
      (acc, p) => {
        const s = getStockStatus(p)
        acc.total += 1
        if (s === 'LOW') acc.low += 1
        if (s === 'OUT') acc.out += 1
        acc.value += p.stock * p.purchasePrice
        return acc
      },
      { total: 0, low: 0, out: 0, value: 0 }
    )
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((item) => {
      const s = getStockStatus(item)
      const matchesStatus = statusFilter === 'ALL' || s === statusFilter
      const matchesCat = categoryFilter === 'ALL' || item.category === categoryFilter
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.barcode && item.barcode.includes(q))
      return matchesStatus && matchesCat && matchesQuery
    })
  }, [products, query, statusFilter, categoryFilter])

  const kpiCards = [
    {
      label: 'Total Items',
      value: String(stats.total),
      icon: 'fa-solid fa-cube',
      cardClass: 'bg-gradient-to-b from-[#eefbf1] to-[#e4f7e8] border-[#d3eedb]',
      iconClass: 'text-[#0e7a28]',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Low Stock',
      value: String(stats.low),
      icon: 'fa-solid fa-triangle-exclamation',
      cardClass: 'bg-gradient-to-b from-[#fff9ee] to-[#fff2dc] border-[#fde7c6]',
      iconClass: 'text-[#d97706]',
      valueClass: 'text-[#92400e]',
    },
    {
      label: 'Out of Stock',
      value: String(stats.out),
      icon: 'fa-solid fa-box-open',
      cardClass: 'bg-gradient-to-b from-[#fff1f4] to-[#ffe6ec] border-[#fcd1dc]',
      iconClass: 'text-[#e11d48]',
      valueClass: 'text-[#be123c]',
    },
    {
      label: 'Stock Value',
      value: formatINR(stats.value),
      icon: 'fa-solid fa-coins',
      cardClass: 'bg-gradient-to-b from-[#f0f7ff] to-[#e5f1ff] border-[#d5e7ff]',
      iconClass: 'text-[#0284c7]',
      valueClass: 'text-slate-900',
    },
  ]

  return (
    <div className="space-y-3" onClick={() => openMenuId && setOpenMenuId(null)}>
      <div className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4 sm:gap-3">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border p-2.5 shadow-[0_3px_10px_rgba(15,23,42,0.03)] sm:p-3.5 ${card.cardClass}`}
          >
            <i className={`${card.icon} text-base sm:text-lg ${card.iconClass}`} aria-hidden="true" />
            <p className="mt-1.5 truncate text-[10px] font-semibold text-slate-600 sm:text-xs">
              {card.label}
            </p>
            <p className={`mt-0.5 truncate text-[15px] font-extrabold leading-tight sm:text-lg ${card.valueClass}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <i
              className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search item name, SKU, barcode, category..."
              className="h-11 w-full rounded-xl border border-slate-200/80 bg-slate-50/80 pl-10 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#138c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138c30]/15"
            />
          </div>

          <button
            type="button"
            onClick={() => onScanNotice?.()}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0b7a2a] text-white shadow-sm transition active:scale-95"
            aria-label="Scan barcode or QR"
          >
            <i className="fa-solid fa-qrcode text-lg" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-bold transition',
                  statusFilter === f.id
                    ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCategories((prev) => !prev)}
            className={cn(
              'flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition',
              showCategories || categoryFilter !== 'ALL'
                ? 'border-[#0b7a2a] bg-[#e6f6ea] text-[#0e7a28]'
                : 'border-slate-200 bg-white text-slate-600'
            )}
            aria-label="Filter by category"
          >
            <i className="fa-solid fa-filter text-xs" aria-hidden="true" />
          </button>
        </div>

        {showCategories && (
          <div className="mt-2.5 flex gap-1.5 overflow-x-auto border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={cn(
                'shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-bold',
                categoryFilter === 'ALL'
                  ? 'bg-[#e6f6ea] text-[#0e7a28]'
                  : 'bg-slate-100 text-slate-600'
              )}
            >
              All Categories
            </button>
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-bold',
                  categoryFilter === cat
                    ? 'bg-[#e6f6ea] text-[#0e7a28]'
                    : 'bg-slate-100 text-slate-600'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <i className="fa-solid fa-box-open mb-2 text-2xl text-slate-300" aria-hidden="true" />
          <p className="text-sm font-bold text-slate-700">No items match</p>
          <p className="mt-1 text-xs text-slate-500">
            Add a new item or clear your search/filter.
          </p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0b7a2a] px-4 py-2 text-xs font-bold text-white"
          >
            <i className="fa-solid fa-plus" aria-hidden="true" />
            Add New Item
          </button>
        </div>
      ) : (
        <div className="grid gap-2.5 md:grid-cols-2">
          {filtered.map((item) => {
            const status = getStockStatus(item)
            const badge = STATUS_BADGES[status]
            const profit = item.sellingPrice - item.purchasePrice
            const margin =
              item.sellingPrice > 0
                ? Math.round((profit / item.sellingPrice) * 100)
                : 0
            const menuOpen = openMenuId === item.id

            return (
              <div
                key={item.id}
                className="relative rounded-2xl border border-slate-100 bg-white p-3.5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-start gap-3">
                  <ProductThumb item={item} size="md" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-extrabold leading-tight text-slate-900">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                          {item.category}
                        </p>
                        <p className="truncate text-[11px] font-medium text-slate-400">
                          SKU: {item.sku}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-start gap-1">
                        <div className="text-right">
                          <span
                            className={cn(
                              'inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                              badge.className
                            )}
                          >
                            {badge.label}
                          </span>
                          <p className="mt-1 text-[14px] font-extrabold leading-tight text-slate-900">
                            {item.stock} {item.unit}
                          </p>
                          <p className="text-[10px] font-medium text-slate-400">
                            Min: {item.minStock} {item.unit}
                          </p>
                        </div>

                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(menuOpen ? null : item.id)}
                            className="flex h-7 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                            aria-label={`Actions for ${item.name}`}
                          >
                            <i className="fa-solid fa-ellipsis-vertical text-sm" aria-hidden="true" />
                          </button>

                          {menuOpen && (
                            <div className="absolute right-0 top-8 z-20 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null)
                                  onQuickStockIn(item.id)
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[#0e7a28] hover:bg-[#f2faf3]"
                              >
                                <i className="fa-solid fa-plus w-3.5 text-center" aria-hidden="true" />
                                Stock In
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null)
                                  onEditItem(item)
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <i className="fa-regular fa-pen-to-square w-3.5 text-center" aria-hidden="true" />
                                Edit Item
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null)
                                  onDeleteItem?.(item)
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                              >
                                <i className="fa-regular fa-trash-can w-3.5 text-center" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-[11.5px]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <i className="fa-solid fa-cart-shopping text-[10px] text-slate-400" aria-hidden="true" />
                      Buy: <strong className="text-slate-900">{formatINR(item.purchasePrice)}</strong>
                    </span>
                    <span className="h-3.5 w-px bg-slate-200" />
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <i className="fa-solid fa-tag text-[10px] text-slate-400" aria-hidden="true" />
                      Sell: <strong className="text-slate-900">{formatINR(item.sellingPrice)}</strong>
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 font-extrabold ${
                      profit >= 0 ? 'text-[#0e7a28]' : 'text-rose-600'
                    }`}
                  >
                    <i
                      className={`fa-solid ${
                        profit >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'
                      } text-[10px]`}
                      aria-hidden="true"
                    />
                    {profit >= 0 ? '+' : ''}
                    {formatINR(profit)} ({margin}%)
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="pt-1 text-right text-[11.5px] font-medium text-slate-500">
        Showing {filtered.length} of {products.length} items
      </p>
    </div>
  )
}
