import { useEffect, useState } from 'react'
import { ProductThumb } from '../../../components/common/ProductThumb'
import { formatINR } from '../../../data/dashboardMockData'
import { cn } from '../../../utils/cn'
import {
  generateSku,
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
} from '../stock.service'

const SECTION_TABS = [
  { id: 'details', label: 'Item Details', icon: 'fa-solid fa-cube' },
  { id: 'pricing', label: 'Pricing & Stock', icon: 'fa-solid fa-coins' },
  { id: 'more', label: 'More Info', icon: 'fa-solid fa-gear' },
]

function buildInitial(editingItem, defaultMinStock) {
  if (editingItem) {
    return {
      name: editingItem.name,
      sku: editingItem.sku,
      barcode: editingItem.barcode || '',
      category: editingItem.category,
      unit: editingItem.unit,
      purchasePrice: String(editingItem.purchasePrice),
      sellingPrice: String(editingItem.sellingPrice),
      stock: String(editingItem.stock),
      minStock: String(editingItem.minStock),
      brand: editingItem.brand || '',
      shelfLocation: editingItem.shelfLocation || '',
      defaultSupplier: editingItem.defaultSupplier || '',
      description: editingItem.description || '',
    }
  }
  return {
    name: '',
    sku: '',
    barcode: '',
    category: '',
    unit: 'pcs',
    purchasePrice: '',
    sellingPrice: '',
    stock: '0',
    minStock: String(defaultMinStock ?? 5),
    brand: '',
    shelfLocation: '',
    defaultSupplier: '',
    description: '',
  }
}

export function AddItemForm({
  editingItem,
  defaultMinStock = 5,
  onSave,
  onCancel,
  onScanNotice,
}) {
  const [form, setForm] = useState(() => buildInitial(editingItem, defaultMinStock))
  const [section, setSection] = useState('details')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setForm(buildInitial(editingItem, defaultMinStock))
    setErrors({})
    setSection('details')
  }, [editingItem, defaultMinStock])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const buy = Number(form.purchasePrice) || 0
  const sell = Number(form.sellingPrice) || 0
  const profitPerUnit = sell - buy
  const marginPct = sell > 0 ? Math.round((profitPerUnit / sell) * 100) : 0

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Item name is required'
    }
    if (!form.category) {
      nextErrors.category = 'Please select a category'
    }
    if (form.purchasePrice === '' || Number(form.purchasePrice) < 0) {
      nextErrors.purchasePrice = 'Enter valid purchase price'
    }
    if (form.sellingPrice === '' || Number(form.sellingPrice) <= 0) {
      nextErrors.sellingPrice = 'Enter selling price > 0'
    }
    if (form.stock === '' || Number(form.stock) < 0) {
      nextErrors.stock = 'Enter valid stock qty'
    }
    if (form.minStock === '' || Number(form.minStock) < 0) {
      nextErrors.minStock = 'Enter min alert qty'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSection(nextErrors.name || nextErrors.category ? 'details' : 'pricing')
      return
    }

    onSave?.(form, editingItem?.id || null)
  }

  const showDetails = section === 'details' || section === 'pricing'

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[26px] border border-white/80 bg-white p-4 shadow-[0_10px_30px_rgba(15,45,25,0.08)] sm:p-5"
    >
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/90 p-1">
        {SECTION_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={cn(
              'flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-1 text-[11px] font-bold transition sm:text-xs',
              section === t.id
                ? 'bg-[#0b7a2a] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <i className={`${t.icon} text-[11px]`} aria-hidden="true" />
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {showDetails && (
        <div className="space-y-3.5">
          {section === 'details' && (
            <>
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-1 pt-5">
                  <ProductThumb
                    item={{ name: form.name || 'Item', category: form.category }}
                    size="md"
                  />
                  <span className="text-[10px] font-semibold text-slate-400">
                    Auto Icon
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="addItemName"
                      className="text-[12px] font-bold text-slate-800"
                    >
                      Item / Product Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <i
                        className="fa-solid fa-cube pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="addItemName"
                        type="text"
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                        placeholder="e.g., Basmati Rice 5kg, USB Cable"
                        className={cn(
                          'h-11 w-full rounded-xl border bg-slate-50/70 pl-9 pr-3 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:bg-white focus:outline-none',
                          errors.name ? 'border-rose-400' : 'border-slate-200'
                        )}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-[10.5px] text-rose-600">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="addItemCat"
                      className="text-[12px] font-bold text-slate-800"
                    >
                      Category <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <i
                        className="fa-solid fa-table-cells-large pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                        aria-hidden="true"
                      />
                      <select
                        id="addItemCat"
                        value={form.category}
                        onChange={(e) => update('category', e.target.value)}
                        className={cn(
                          'h-11 w-full appearance-none rounded-xl border bg-slate-50/70 pl-9 pr-8 text-[12.5px] text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none',
                          !form.category && 'text-slate-400',
                          errors.category ? 'border-rose-400' : 'border-slate-200'
                        )}
                      >
                        <option value="">Select Category</option>
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat} className="text-slate-900">
                            {cat}
                          </option>
                        ))}
                      </select>
                      <i
                        className="fa-solid fa-chevron-down pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400"
                        aria-hidden="true"
                      />
                    </div>
                    {errors.category && (
                      <p className="text-[10.5px] text-rose-600">{errors.category}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="addItemUnit"
                  className="text-[12px] font-bold text-slate-800"
                >
                  Unit <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i
                    className="fa-solid fa-scale-balanced pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                    aria-hidden="true"
                  />
                  <select
                    id="addItemUnit"
                    value={form.unit}
                    onChange={(e) => update('unit', e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-7 text-[13px] font-medium text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                  >
                    {PRODUCT_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                  <i
                    className="fa-solid fa-chevron-down pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[10.5px] text-slate-400">
                  SKU code &amp; barcode are optional and available under{' '}
                  <button
                    type="button"
                    onClick={() => setSection('more')}
                    className="cursor-pointer font-semibold text-[#0e7a28] hover:underline"
                  >
                    More Info
                  </button>
                  .
                </p>
              </div>
            </>
          )}

          <div className="rounded-2xl border border-[#d8eedc] bg-[#f1faf3] p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="flex items-center gap-2 text-[13px] font-extrabold text-[#0b6f24]">
                <i className="fa-solid fa-tag text-xs" aria-hidden="true" />
                Pricing
              </p>
              {(buy > 0 || sell > 0) && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    profitPerUnit >= 0
                      ? 'bg-white text-[#0e7a28]'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {profitPerUnit >= 0 ? '+' : ''}
                  {formatINR(profitPerUnit)} ({marginPct}%)
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11.5px] font-bold text-slate-800">
                  Purchase Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.purchasePrice}
                    onChange={(e) => update('purchasePrice', e.target.value)}
                    placeholder="0.00"
                    className={cn(
                      'h-11 w-full rounded-xl border bg-white pl-7 pr-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none',
                      errors.purchasePrice ? 'border-rose-400' : 'border-slate-200'
                    )}
                  />
                </div>
                {errors.purchasePrice && (
                  <p className="text-[10.5px] text-rose-600">{errors.purchasePrice}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11.5px] font-bold text-slate-800">
                  Selling Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i
                    className="fa-solid fa-tag pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.sellingPrice}
                    onChange={(e) => update('sellingPrice', e.target.value)}
                    placeholder="0.00"
                    className={cn(
                      'h-11 w-full rounded-xl border bg-white pl-8 pr-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:outline-none',
                      errors.sellingPrice ? 'border-rose-400' : 'border-slate-200'
                    )}
                  />
                </div>
                {errors.sellingPrice && (
                  <p className="text-[10.5px] text-rose-600">{errors.sellingPrice}</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#f5e6c5] bg-[#fff9ec] p-3.5">
            <p className="mb-2.5 flex items-center gap-2 text-[13px] font-extrabold text-[#9a5b08]">
              <i className="fa-solid fa-layer-group text-xs" aria-hidden="true" />
              Stock Information
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11.5px] font-bold text-slate-800">
                  {editingItem ? 'Current Stock' : 'Opening Stock'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i
                    className="fa-solid fa-cubes pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={0}
                    value={form.stock}
                    onChange={(e) => update('stock', e.target.value)}
                    placeholder="0"
                    className={cn(
                      'h-11 w-full rounded-xl border bg-white pl-9 pr-3 text-sm font-semibold text-slate-900 focus:border-[#d97706] focus:outline-none',
                      errors.stock ? 'border-rose-400' : 'border-slate-200'
                    )}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11.5px] font-bold text-slate-800">
                  Minimum Stock Alert <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i
                    className="fa-solid fa-bell pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={0}
                    value={form.minStock}
                    onChange={(e) => update('minStock', e.target.value)}
                    placeholder="5"
                    className={cn(
                      'h-11 w-full rounded-xl border bg-white pl-9 pr-3 text-sm font-semibold text-slate-900 focus:border-[#d97706] focus:outline-none',
                      errors.minStock ? 'border-rose-400' : 'border-slate-200'
                    )}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'more' && (
        <div className="space-y-3.5">
          <div className="space-y-1">
            <label
              htmlFor="addItemSku"
              className="text-[12px] font-bold text-slate-800"
            >
              SKU Code{' '}
              <span className="font-normal text-slate-400">(Optional — auto-created if empty)</span>
            </label>
            <div className="relative">
              <i
                className="fa-solid fa-hashtag pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-hidden="true"
              />
              <input
                id="addItemSku"
                type="text"
                value={form.sku}
                onChange={(e) => update('sku', e.target.value.toUpperCase())}
                placeholder="e.g., RIC-101"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-20 text-[12.5px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => update('sku', generateSku(form.name))}
                className="absolute right-1.5 top-1/2 inline-flex -translate-y-1/2 cursor-pointer items-center gap-1 rounded-lg border border-[#a8dbb3] bg-[#edf8ef] px-2 py-1 text-[10.5px] font-bold text-[#0e7a28] active:scale-95"
              >
                <i className="fa-solid fa-rotate text-[9px]" aria-hidden="true" />
                Auto
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="addItemBarcode"
              className="text-[12px] font-bold text-slate-800"
            >
              Barcode{' '}
              <span className="font-normal text-slate-400">(Optional — for scanners)</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <i
                  className="fa-solid fa-barcode pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="addItemBarcode"
                  type="text"
                  value={form.barcode}
                  onChange={(e) => update('barcode', e.target.value)}
                  placeholder="Scan barcode or enter manually"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => onScanNotice?.()}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#b7e2c1] bg-[#edf8ef] text-[#0e7a28] active:scale-95"
                aria-label="Scan barcode"
              >
                <i className="fa-solid fa-qrcode text-base" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-bold text-slate-800">
              Brand / Company (Optional)
            </label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => update('brand', e.target.value)}
              placeholder="e.g., Fortune, Samsung, Raymond"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[12px] font-bold text-slate-800">
                Rack / Shelf No.
              </label>
              <input
                type="text"
                value={form.shelfLocation}
                onChange={(e) => update('shelfLocation', e.target.value)}
                placeholder="e.g., Rack A2"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-bold text-slate-800">
                Default Supplier
              </label>
              <input
                type="text"
                value={form.defaultSupplier}
                onChange={(e) => update('defaultSupplier', e.target.value)}
                placeholder="Supplier name"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-bold text-slate-800">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Size, warranty, expiry notes, or variant details..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-900 focus:border-[#0e7a28] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center gap-2.5">
        {editingItem && (
          <button
            type="button"
            onClick={onCancel}
            className="h-[52px] shrink-0 cursor-pointer rounded-full border border-slate-200 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-[15px] font-extrabold text-white shadow-[0_8px_22px_rgba(12,122,38,0.28)] transition active:scale-[0.99]"
        >
          <i className="fa-solid fa-check" aria-hidden="true" />
          {editingItem ? 'Update Item' : 'Save Item to Inventory'}
        </button>
      </div>
    </form>
  )
}
