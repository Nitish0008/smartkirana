const DEFAULT_SUPPLIERS = [
  {
    id: 'SUP-101',
    name: 'Metro Wholesale Distributors',
    contactPerson: 'Suresh Agarwal',
    mobile: '9820012345',
    address: 'Market Yard, Gate 4, Pune',
    gstNumber: '27AABCM1234F1Z2',
    pendingPayable: 1200,
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'SUP-102',
    name: 'FreshCare Distributors',
    contactPerson: 'Kavita Deshmukh',
    mobile: '9850098765',
    address: 'Hadapsar Industrial Area, Pune',
    gstNumber: '',
    pendingPayable: 0,
    createdAt: '2026-12-15T11:30:00.000Z',
  },
  {
    id: 'SUP-103',
    name: 'Apex Tech & Accessories',
    contactPerson: 'Rohit Verma',
    mobile: '9766011223',
    address: 'Pimpri Electronics Hub, Pune',
    gstNumber: '27AABCA9876H1Z8',
    pendingPayable: 0,
    createdAt: '2026-12-19T14:20:00.000Z',
  },
]

function suppliersKey(storeId) {
  return `smart_store_suppliers_${storeId || 'default'}_v1`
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

export function getStoreSuppliers(storeId) {
  const key = suppliersKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_SUPPLIERS)
    return DEFAULT_SUPPLIERS
  }
  return existing
}

export function saveStoreSupplier(storeId, data, editingId = null) {
  const suppliers = getStoreSuppliers(storeId)
  if (editingId) {
    const updated = suppliers.map((s) =>
      s.id === editingId
        ? {
            ...s,
            name: data.name.trim(),
            contactPerson: data.contactPerson?.trim() || '',
            mobile: data.mobile.trim(),
            address: data.address?.trim() || '',
            gstNumber: data.gstNumber?.trim().toUpperCase() || '',
          }
        : s
    )
    writeJson(suppliersKey(storeId), updated)
    return updated
  }

  const newSupplier = {
    id: `SUP-${Date.now().toString().slice(-4)}`,
    name: data.name.trim(),
    contactPerson: data.contactPerson?.trim() || '',
    mobile: data.mobile.trim(),
    address: data.address?.trim() || '',
    gstNumber: data.gstNumber?.trim().toUpperCase() || '',
    pendingPayable: 0,
    createdAt: new Date().toISOString(),
  }
  const next = [newSupplier, ...suppliers]
  writeJson(suppliersKey(storeId), next)
  return next
}

export function addSupplierPayable(storeId, supplierId, amount) {
  if (!supplierId || !amount || amount <= 0) return
  const suppliers = getStoreSuppliers(storeId)
  const updated = suppliers.map((s) =>
    s.id === supplierId
      ? { ...s, pendingPayable: Math.max(0, Math.round(((s.pendingPayable || 0) + amount) * 100) / 100) }
      : s
  )
  writeJson(suppliersKey(storeId), updated)
}
