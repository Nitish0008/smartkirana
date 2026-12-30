const DEFAULT_CUSTOMERS = [
  {
    id: 'CUST-101',
    name: 'Rohan Kulkarni',
    mobile: '9822011223',
    address: 'Baner Road, Pune',
    dueBalance: 0,
  },
  {
    id: 'CUST-102',
    name: 'Meera Joshi',
    mobile: '9765432109',
    address: 'Kothrud, Pune',
    dueBalance: 800,
  },
  {
    id: 'CUST-103',
    name: 'Vikram Singh',
    mobile: '9890123456',
    address: 'Shivajinagar, Pune',
    dueBalance: 900,
  },
  {
    id: 'CUST-104',
    name: 'Sneha Desai',
    mobile: '9923456781',
    address: 'Aundh, Pune',
    dueBalance: 0,
  },
]

function customersKey(storeId) {
  return `smart_store_customers_${storeId || 'default'}_v1`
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

export function getStoreCustomers(storeId) {
  const key = customersKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_CUSTOMERS)
    return DEFAULT_CUSTOMERS
  }
  return existing
}

export function addStoreCustomer(storeId, data) {
  const customers = getStoreCustomers(storeId)
  const newCustomer = {
    id: `CUST-${Date.now().toString().slice(-4)}`,
    name: data.name.trim(),
    mobile: data.mobile.trim(),
    address: data.address?.trim() || '',
    dueBalance: 0,
  }
  const next = [newCustomer, ...customers]
  writeJson(customersKey(storeId), next)
  return { customer: newCustomer, customers: next }
}

export function addCustomerDue(storeId, customerId, dueAmount) {
  if (!customerId || !dueAmount || dueAmount <= 0) return
  const customers = getStoreCustomers(storeId)
  const updated = customers.map((c) =>
    c.id === customerId ? { ...c, dueBalance: (c.dueBalance || 0) + dueAmount } : c
  )
  writeJson(customersKey(storeId), updated)
}
