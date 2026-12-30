import { RECENT_BILLS_MOCK } from '../../data/billsMockData'

function billsKey(storeId) {
  return `smart_store_bills_${storeId || 'default'}_v1`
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

export function getStoreBills(storeId) {
  const key = billsKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, RECENT_BILLS_MOCK)
    return RECENT_BILLS_MOCK
  }
  return existing
}

export function getNextBillNumber(storeId) {
  const bills = getStoreBills(storeId)
  const maxNum = bills.reduce((max, b) => {
    const n = parseInt(String(b.id), 10)
    return Number.isFinite(n) && n > max ? n : max
  }, 1034)
  return String(maxNum + 1)
}

export function saveStoreBill(storeId, billData) {
  const bills = getStoreBills(storeId)
  const now = new Date()
  const newBill = {
    id: billData.id || getNextBillNumber(storeId),
    customerId: billData.customerId || '',
    customer: billData.customer || 'Walk-in Customer',
    mobile: billData.mobile || '',
    date: now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    items: billData.items,
    subtotal: billData.subtotal,
    discount: billData.discount || 0,
    total: billData.total,
    paid: billData.paid,
    due: billData.due,
    mode: billData.mode, // 'CASH' | 'UPI' | 'CREDIT'
    upiRef: billData.upiRef || '',
    status: billData.status, // 'PAID' | 'PARTIAL' | 'CREDIT'
  }
  const next = [newBill, ...bills]
  writeJson(billsKey(storeId), next)
  return { bill: newBill, bills: next }
}
