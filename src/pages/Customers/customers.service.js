import { formatINR } from '../../data/dashboardMockData'
import { formatQty, roundMoney } from '../../utils/quantity'

export {
  addCustomerDue,
  addStoreCustomer,
  getStoreCustomers,
} from '../NewBill/customers.service'

export function buildDueReminderText({ customer, dueBills = [], store, billPrefix = 'INV', plain = false }) {
  const b = (text) => (plain ? text : `*${text}*`)
  const lines = [
    `Hello ${customer.name},`,
    `Friendly reminder from ${b(store?.storeName || 'Smart Store')}.`,
    `Your total pending due is ${b(formatINR(customer.dueBalance || 0))}.`,
  ]

  const unpaid = dueBills.filter((bill) => (bill.due || 0) > 0)
  if (unpaid.length > 0) {
    lines.push('', b('Pending Bills & Items:'))
    unpaid.forEach((bill) => {
      lines.push(`${billPrefix}-${bill.id} (${bill.date}) — Due: ${formatINR(bill.due)}`)
      ;(bill.items || []).forEach((item) => {
        lines.push(
          `  • ${item.name} (${formatQty(item.qty, item.unit || 'pcs')}) = ${formatINR(
            roundMoney(item.qty * item.rate)
          )}`
        )
      })
      if ((bill.paid || 0) > 0) {
        lines.push(`  (Paid: ${formatINR(bill.paid)})`)
      }
    })
  }

  if (store?.upiId) {
    lines.push('', `Pay via UPI: ${store.upiId}`)
  }
  lines.push('', 'Thank you!')
  return lines.join('\n')
}

export function buildDueReminderWhatsAppUrl(params) {
  const phone = params.customer?.mobile?.replace(/\D/g, '').slice(-10)
  const text = buildDueReminderText({ ...params, plain: false })
  return `https://wa.me/${phone ? `91${phone}` : ''}?text=${encodeURIComponent(text)}`
}

export function buildDueReminderSmsUrl(params) {
  const phone = params.customer?.mobile?.replace(/\D/g, '').slice(-10)
  const text = buildDueReminderText({ ...params, plain: true })
  return `sms:${phone ? `+91${phone}` : ''}?body=${encodeURIComponent(text)}`
}

const CUSTOMERS_KEY_PREFIX = 'smart_store_customers_'
const PAYMENTS_KEY_PREFIX = 'smart_store_due_payments_'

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

function paymentsKey(storeId) {
  return `${PAYMENTS_KEY_PREFIX}${storeId || 'default'}_v1`
}

function customersKey(storeId) {
  return `${CUSTOMERS_KEY_PREFIX}${storeId || 'default'}_v1`
}

export function getCustomerPayments(storeId) {
  return readJson(paymentsKey(storeId), [
    {
      id: 'PAY-101',
      customerId: 'CUST-102',
      customerName: 'Meera Joshi',
      amount: 500,
      mode: 'UPI',
      note: 'Partial due settled',
      date: '28 Dec 2026',
    },
  ])
}

export function receiveCustomerPayment(storeId, { customerId, customerName, amount, mode, note }) {
  const paid = Number(amount)
  if (!Number.isFinite(paid) || paid <= 0) {
    throw new Error('Enter a payment amount greater than 0.')
  }

  const customers = readJson(customersKey(storeId), [])
  let newBalance = 0
  const updatedCustomers = customers.map((c) => {
    if (c.id !== customerId) return c
    newBalance = Math.max(0, Math.round(((c.dueBalance || 0) - paid) * 100) / 100)
    return { ...c, dueBalance: newBalance }
  })
  writeJson(customersKey(storeId), updatedCustomers)

  const payment = {
    id: `PAY-${Date.now().toString().slice(-4)}`,
    customerId,
    customerName,
    amount: paid,
    mode: mode || 'CASH',
    note: note?.trim() || 'Due payment received',
    date: new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    newBalance,
  }
  const existingPayments = getCustomerPayments(storeId)
  const updatedPayments = [payment, ...existingPayments]
  writeJson(paymentsKey(storeId), updatedPayments)

  return {
    customers: updatedCustomers,
    payments: updatedPayments,
    payment,
  }
}
