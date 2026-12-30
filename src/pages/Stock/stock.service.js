import { roundMoney, roundQty } from '../../utils/quantity'

export const PRODUCT_CATEGORIES = [
  'Groceries & Staples',
  'Essentials & Oil',
  'Beverages & Snacks',
  'Personal Care',
  'Electronics & Accessories',
  'Clothing & Apparel',
  'Household & Cleaning',
  'Stationery & Books',
  'Health & Wellness',
  'Hardware & Tools',
  'General Retail',
]

export const PRODUCT_UNITS = ['pcs', 'kg', 'g', 'L', 'ml', 'pack', 'box', 'dozen', 'pair']

const DEFAULT_PRODUCTS = [
  {
    id: 'PRD-1000',
    name: 'Rice Joha',
    sku: 'RIC-443',
    barcode: '8901234560005',
    category: 'Groceries & Staples',
    unit: 'kg',
    purchasePrice: 52,
    sellingPrice: 68,
    stock: 25,
    minStock: 5,
    brand: '',
    shelfLocation: 'Rack A1',
    defaultSupplier: 'Metro Distributors',
    description: '',
    updatedAt: '2026-12-29T10:15:00.000Z',
  },
  {
    id: 'PRD-1001',
    name: 'Premium Basmati Rice 5kg',
    sku: 'RIC-5KG-01',
    barcode: '8901234560012',
    category: 'Groceries & Staples',
    unit: 'pack',
    purchasePrice: 460,
    sellingPrice: 540,
    stock: 2,
    minStock: 10,
    brand: '',
    shelfLocation: 'Rack A2',
    defaultSupplier: '',
    description: '',
    updatedAt: '2026-12-29T09:15:00.000Z',
  },
  {
    id: 'PRD-1002',
    name: 'Refined Sunflower Oil 1L',
    sku: 'OIL-1L-02',
    barcode: '8901234560029',
    category: 'Essentials & Oil',
    unit: 'L',
    purchasePrice: 138,
    sellingPrice: 165,
    stock: 0,
    minStock: 12,
    brand: '',
    shelfLocation: 'Rack B1',
    defaultSupplier: '',
    description: '',
    updatedAt: '2026-12-29T08:40:00.000Z',
  },
  {
    id: 'PRD-1003',
    name: 'Wireless USB-C Cable 1m',
    sku: 'ELC-USC-03',
    barcode: '8901234560036',
    category: 'Electronics & Accessories',
    unit: 'pcs',
    purchasePrice: 145,
    sellingPrice: 250,
    stock: 3,
    minStock: 8,
    brand: '',
    shelfLocation: 'Counter 1',
    defaultSupplier: '',
    description: '',
    updatedAt: '2026-12-28T17:20:00.000Z',
  },
  {
    id: 'PRD-1004',
    name: 'Herbal Hand Wash 250ml',
    sku: 'PRC-HWS-04',
    barcode: '8901234560043',
    category: 'Personal Care',
    unit: 'pcs',
    purchasePrice: 78,
    sellingPrice: 110,
    stock: 18,
    minStock: 6,
    brand: '',
    shelfLocation: 'Shelf C3',
    defaultSupplier: 'FreshCare Distributors',
    description: '',
    updatedAt: '2026-12-28T14:05:00.000Z',
  },
  {
    id: 'PRD-1005',
    name: 'A4 Ruled Notebook (200p)',
    sku: 'STN-NBK-05',
    barcode: '8901234560050',
    category: 'Stationery & Books',
    unit: 'pcs',
    purchasePrice: 60,
    sellingPrice: 85,
    stock: 42,
    minStock: 10,
    brand: '',
    shelfLocation: 'Shelf D1',
    defaultSupplier: '',
    description: '',
    updatedAt: '2026-12-27T11:30:00.000Z',
  },
]

const DEFAULT_MOVEMENTS = [
  {
    id: 'MOV-101',
    productId: 'PRD-1004',
    productName: 'Herbal Hand Wash 250ml',
    type: 'IN',
    qty: 20,
    unitCost: 78,
    totalCost: 1560,
    previousStock: 0,
    newStock: 20,
    supplier: 'FreshCare Distributors',
    invoiceNo: 'FC-2041',
    entryDate: '2026-12-28',
    note: 'Opening batch arrival',
    createdAt: '2026-12-28T14:05:00.000Z',
  },
  {
    id: 'MOV-102',
    productId: 'PRD-1001',
    productName: 'Premium Basmati Rice 5kg',
    type: 'OUT',
    qty: 3,
    unitCost: 460,
    totalCost: 1380,
    previousStock: 5,
    newStock: 2,
    supplier: '',
    invoiceNo: '',
    entryDate: '2026-12-29',
    note: 'Damaged pack removed',
    createdAt: '2026-12-29T09:15:00.000Z',
  },
]

function productsKey(storeId) {
  return `smart_store_products_${storeId || 'default'}_v2`
}

function movementsKey(storeId) {
  return `smart_store_movements_${storeId || 'default'}_v2`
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

export function getStoreProducts(storeId) {
  const key = productsKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_PRODUCTS)
    return DEFAULT_PRODUCTS
  }
  return existing
}

export function getStockMovements(storeId) {
  const key = movementsKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_MOVEMENTS)
    return DEFAULT_MOVEMENTS
  }
  return existing
}

export function saveStoreProduct(storeId, productData, editingId = null) {
  const products = getStoreProducts(storeId)
  const now = new Date().toISOString()

  if (editingId) {
    const updated = products.map((item) =>
      item.id === editingId
        ? {
            ...item,
            name: productData.name.trim(),
            sku: productData.sku.trim().toUpperCase() || item.sku,
            barcode: productData.barcode.trim(),
            category: productData.category,
            unit: productData.unit,
            purchasePrice: Number(productData.purchasePrice),
            sellingPrice: Number(productData.sellingPrice),
            stock: roundQty(productData.stock),
            minStock: roundQty(productData.minStock),
            brand: productData.brand?.trim() || '',
            shelfLocation: productData.shelfLocation?.trim() || '',
            defaultSupplier: productData.defaultSupplier?.trim() || '',
            description: productData.description?.trim() || '',
            updatedAt: now,
          }
        : item
    )
    writeJson(productsKey(storeId), updated)
    return updated
  }

  const newProduct = {
    id: `PRD-${Date.now().toString().slice(-5)}`,
    name: productData.name.trim(),
    sku: productData.sku.trim().toUpperCase() || generateSku(productData.name),
    barcode: productData.barcode.trim(),
    category: productData.category,
    unit: productData.unit,
    purchasePrice: Number(productData.purchasePrice),
    sellingPrice: Number(productData.sellingPrice),
    stock: roundQty(productData.stock),
    minStock: roundQty(productData.minStock),
    brand: productData.brand?.trim() || '',
    shelfLocation: productData.shelfLocation?.trim() || '',
    defaultSupplier: productData.defaultSupplier?.trim() || '',
    description: productData.description?.trim() || '',
    updatedAt: now,
  }

  const next = [newProduct, ...products]
  writeJson(productsKey(storeId), next)

  if (newProduct.stock > 0) {
    const movements = getStockMovements(storeId)
    const entry = {
      id: `MOV-${Date.now().toString().slice(-5)}`,
      productId: newProduct.id,
      productName: newProduct.name,
      type: 'IN',
      qty: newProduct.stock,
      unitCost: newProduct.purchasePrice,
      totalCost: roundMoney(newProduct.stock * newProduct.purchasePrice),
      previousStock: 0,
      newStock: newProduct.stock,
      supplier: newProduct.defaultSupplier || 'Opening Stock',
      invoiceNo: '',
      entryDate: now.slice(0, 10),
      note: 'Added with new product',
      createdAt: now,
    }
    writeJson(movementsKey(storeId), [entry, ...movements])
  }

  return next
}

export function deleteStoreProduct(storeId, productId) {
  const next = getStoreProducts(storeId).filter((p) => p.id !== productId)
  writeJson(productsKey(storeId), next)
  return next
}

export function applyStockMovement(storeId, payload) {
  const products = getStoreProducts(storeId)
  const target = products.find((p) => p.id === payload.productId)
  if (!target) {
    throw new Error('Please select a valid product.')
  }

  const qty = Number(payload.qty)
  if (!Number.isFinite(qty) || (payload.type === 'ADJUST' ? qty < 0 : qty <= 0)) {
    throw new Error(
      payload.type === 'ADJUST'
        ? 'Adjusted stock quantity must be 0 or more.'
        : 'Quantity must be greater than 0.'
    )
  }

  const previousStock = roundQty(target.stock)
  let newStock = previousStock
  if (payload.type === 'IN') newStock = roundQty(previousStock + qty)
  if (payload.type === 'OUT') newStock = roundQty(Math.max(0, previousStock - qty))
  if (payload.type === 'ADJUST') newStock = roundQty(qty)

  const now = new Date().toISOString()
  const unitCost =
    payload.unitCost !== '' && payload.unitCost !== undefined
      ? Number(payload.unitCost)
      : target.purchasePrice

  const updatedProducts = products.map((p) =>
    p.id === target.id
      ? {
          ...p,
          stock: newStock,
          purchasePrice:
            payload.type === 'IN' && unitCost > 0 ? unitCost : p.purchasePrice,
          updatedAt: now,
        }
      : p
  )

  const movement = {
    id: `MOV-${Date.now().toString().slice(-5)}`,
    productId: target.id,
    productName: target.name,
    type: payload.type,
    qty:
      payload.type === 'ADJUST'
        ? roundQty(Math.abs(newStock - previousStock))
        : roundQty(qty),
    unitCost,
    totalCost:
      payload.type === 'IN'
        ? roundMoney(qty * unitCost)
        : roundMoney(Math.abs(newStock - previousStock) * unitCost),
    previousStock,
    newStock,
    supplier: payload.supplier?.trim() || '',
    invoiceNo: payload.invoiceNo?.trim() || '',
    entryDate: payload.entryDate || now.slice(0, 10),
    note: payload.note?.trim() || '',
    createdAt: now,
  }

  const movements = getStockMovements(storeId)
  writeJson(productsKey(storeId), updatedProducts)
  writeJson(movementsKey(storeId), [movement, ...movements])

  return { products: updatedProducts, movements: [movement, ...movements], movement }
}

export function getStockStatus(item) {
  if (item.stock <= 0) return 'OUT'
  if (item.stock <= item.minStock) return 'LOW'
  return 'OK'
}

export function generateSku(name) {
  const letters = (name || 'ITM')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X')
  const num = Math.floor(100 + Math.random() * 900)
  return `${letters}-${num}`
}
