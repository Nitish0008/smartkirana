import { roundMoney, roundQty } from '../../utils/quantity'
import { applyStockMovement } from '../Stock/stock.service'
import { addSupplierPayable } from '../Suppliers/suppliers.service'

const DEFAULT_PURCHASES = [
  {
    id: 'PUR-502',
    supplierId: 'SUP-101',
    supplierName: 'Metro Wholesale Distributors',
    invoiceNo: 'MWD-4082',
    date: '2026-12-29',
    items: [
      { productId: 'PRD-1000', name: 'Rice Joha', unit: 'kg', qty: 25, rate: 52 },
      { productId: 'PRD-1002', name: 'Refined Sunflower Oil 1L', unit: 'L', qty: 10, rate: 138 },
    ],
    total: 2680,
    paid: 1480,
    due: 1200,
    status: 'PARTIAL',
    note: 'Monthly staple restock',
  },
  {
    id: 'PUR-501',
    supplierId: 'SUP-102',
    supplierName: 'FreshCare Distributors',
    invoiceNo: 'FC-2041',
    date: '2026-12-28',
    items: [
      { productId: 'PRD-1004', name: 'Herbal Hand Wash 250ml', unit: 'pcs', qty: 20, rate: 78 },
    ],
    total: 1560,
    paid: 1560,
    due: 0,
    status: 'PAID',
    note: 'Opening batch arrival',
  },
]

function purchasesKey(storeId) {
  return `smart_store_purchases_${storeId || 'default'}_v1`
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getStorePurchases(storeId) {
  const key = purchasesKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_PURCHASES)
    return DEFAULT_PURCHASES
  }
  return existing
}

export function saveStorePurchase(storeId, data) {
  const purchases = getStorePurchases(storeId)
  const total = roundMoney(
    data.items.reduce((sum, it) => sum + roundQty(it.qty) * Number(it.rate || 0), 0)
  )
  const paid = Math.min(total, Math.max(0, roundMoney(Number(data.paid) || 0)))
  const due = roundMoney(Math.max(0, total - paid))
  const status = due === 0 ? 'PAID' : paid > 0 ? 'PARTIAL' : 'PENDING'

  const record = {
    id: `PUR-${Date.now().toString().slice(-4)}`,
    supplierId: data.supplierId,
    supplierName: data.supplierName,
    invoiceNo: data.invoiceNo?.trim() || '',
    date: data.date || new Date().toISOString().slice(0, 10),
    items: data.items.map((it) => ({
      productId: it.productId,
      name: it.name,
      unit: it.unit,
      qty: roundQty(it.qty),
      rate: Number(it.rate),
    })),
    total,
    paid,
    due,
    status,
    note: data.note?.trim() || '',
  }

  // Auto stock-in each purchased product
  record.items.forEach((it) => {
    try {
      applyStockMovement(storeId, {
        productId: it.productId,
        type: 'IN',
        qty: it.qty,
        unitCost: it.rate,
        supplier: record.supplierName,
        invoiceNo: record.invoiceNo,
        entryDate: record.date,
        note: record.note || `Purchase ${record.id}`,
      })
    } catch {
      // Ignore gracefully if product missing
    }
  })

  if (due > 0 && record.supplierId) {
    addSupplierPayable(storeId, record.supplierId, due)
  }

  const next = [record, ...purchases]
  writeJson(purchasesKey(storeId), next)
  return { purchase: record, purchases: next }
}
