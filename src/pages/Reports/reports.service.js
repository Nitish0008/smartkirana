const DEFAULT_EXPENSES = [
  {
    id: 'EXP-101',
    title: 'Electricity Bill',
    category: 'Utilities',
    amount: 850,
    date: '2026-12-28',
  },
  {
    id: 'EXP-102',
    title: 'Shop Internet & Wi-Fi',
    category: 'Utilities',
    amount: 599,
    date: '2026-12-25',
  },
  {
    id: 'EXP-103',
    title: 'Packing Bags & Supplies',
    category: 'Operations',
    amount: 420,
    date: '2026-12-29',
  },
]

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
}

function expensesKey(storeId) {
  return `smart_store_expenses_${storeId || 'default'}_v1`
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

export function getStoreExpenses(storeId) {
  const key = expensesKey(storeId)
  const existing = readJson(key, null)
  if (!existing) {
    writeJson(key, DEFAULT_EXPENSES)
    return DEFAULT_EXPENSES
  }
  return existing
}

export function addStoreExpense(storeId, data) {
  const amount = Number(data.amount)
  if (!data.title.trim()) throw new Error('Enter expense name')
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter valid amount > 0')
  const expenses = getStoreExpenses(storeId)
  const entry = {
    id: `EXP-${Date.now().toString().slice(-4)}`,
    title: data.title.trim(),
    category: data.category || 'Other',
    amount,
    mode: data.mode || 'CASH',
    note: data.note?.trim() || '',
    date: data.date || new Date().toISOString().slice(0, 10),
  }
  const next = [entry, ...expenses]
  writeJson(expensesKey(storeId), next)
  return next
}

export function updateStoreExpense(storeId, expenseId, data) {
  const amount = Number(data.amount)
  if (!data.title.trim()) throw new Error('Enter expense name')
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter valid amount > 0')
  const next = getStoreExpenses(storeId).map((e) =>
    e.id === expenseId
      ? {
          ...e,
          title: data.title.trim(),
          category: data.category || 'Other',
          amount,
          mode: data.mode || 'CASH',
          note: data.note?.trim() || '',
          date: data.date || e.date,
        }
      : e
  )
  writeJson(expensesKey(storeId), next)
  return next
}

export function deleteStoreExpense(storeId, expenseId) {
  const next = getStoreExpenses(storeId).filter((e) => e.id !== expenseId)
  writeJson(expensesKey(storeId), next)
  return next
}

/**
 * Parses either ISO ('2026-12-29') or display ('29 Dec 2026') dates reliably.
 */
export function parseAnyDate(dateStr) {
  if (!dateStr) return null
  const s = String(dateStr).trim()
  // ISO yyyy-mm-dd
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (iso) {
    return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  }
  // dd Mon yyyy (e.g. "29 Dec 2026")
  const dmy = /^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/.exec(s)
  if (dmy) {
    const m = MONTH_MAP[dmy[2].slice(0, 3).toLowerCase()]
    if (m !== undefined) {
      return new Date(Number(dmy[3]), m, Number(dmy[1]))
    }
  }
  const parsed = new Date(s)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatMonthShort(year, monthIndex) {
  return `${MONTH_SHORT[monthIndex]} ${year}`
}

export function getMonthDateRangeLabel(year, monthIndex) {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  const m = MONTH_SHORT[monthIndex]
  return `01 ${m} ${year} – ${String(lastDay).padStart(2, '0')} ${m} ${year}`
}

export function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function estimateBillCost(bill, productMap) {
  let cost = 0
  ;(bill.items || []).forEach((it) => {
    const prod = productMap[it.productId]
    const unitCost = prod ? Number(prod.purchasePrice || 0) : Number(it.rate || 0) * 0.74
    cost += unitCost * Number(it.qty || 0)
  })
  return Math.round(cost)
}

export function computeMetricsForBills(bills, expenses, productMap) {
  let sales = 0
  let collection = 0
  let due = 0
  let cash = 0
  let upi = 0
  let credit = 0
  let cost = 0
  const dueCustomerSet = new Set()

  bills.forEach((b) => {
    const total = Number(b.total || 0)
    const paid = Number(b.paid || 0)
    const bDue = Number(b.due || 0)
    sales += total
    collection += paid
    due += bDue
    if (b.mode === 'UPI') upi += paid
    else if (b.mode === 'CASH') cash += paid
    if (bDue > 0) {
      credit += bDue
      const key = b.customerId || b.mobile || b.customer
      if (key) dueCustomerSet.add(key)
    }
    cost += estimateBillCost(b, productMap)
  })

  const expenseTotal = (expenses || []).reduce((s, e) => s + Number(e.amount || 0), 0)
  const grossProfit = sales - cost
  const profit = grossProfit - expenseTotal
  const collectionPct = sales > 0 ? Math.min(100, (collection / sales) * 100) : 0
  const marginPct = sales > 0 ? (profit / sales) * 100 : 0

  return {
    sales: Math.round(sales),
    collection: Math.round(collection),
    due: Math.round(due),
    cash: Math.round(cash),
    upi: Math.round(upi),
    credit: Math.round(credit),
    cost: Math.round(cost),
    expenseTotal: Math.round(expenseTotal),
    grossProfit: Math.round(grossProfit),
    profit: Math.round(profit),
    collectionPct,
    marginPct,
    billsCount: bills.length,
    dueCustomersCount: dueCustomerSet.size,
  }
}

export function buildWeeklyTrend(bills, expenses, productMap, year, monthIndex) {
  const m = MONTH_SHORT[monthIndex]
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  const buckets = [
    { key: 'W1', range: `1–7 ${m}`, start: 1, end: 7, sales: 0, profit: 0, bills: 0 },
    { key: 'W2', range: `8–14 ${m}`, start: 8, end: 14, sales: 0, profit: 0, bills: 0 },
    { key: 'W3', range: `15–21 ${m}`, start: 15, end: 21, sales: 0, profit: 0, bills: 0 },
    { key: 'W4', range: `22–28 ${m}`, start: 22, end: 28, sales: 0, profit: 0, bills: 0 },
    { key: 'W5', range: `29–${lastDay} ${m}`, start: 29, end: lastDay, sales: 0, profit: 0, bills: 0 },
  ]

  bills.forEach((b) => {
    const dt = parseAnyDate(b.date)
    if (!dt || dt.getFullYear() !== year || dt.getMonth() !== monthIndex) return
    const day = dt.getDate()
    const idx = Math.min(4, Math.floor((day - 1) / 7))
    buckets[idx].sales += Number(b.total || 0)
    buckets[idx].profit += Number(b.total || 0) - estimateBillCost(b, productMap)
    buckets[idx].bills += 1
  })

  expenses.forEach((e) => {
    const dt = parseAnyDate(e.date)
    if (!dt || dt.getFullYear() !== year || dt.getMonth() !== monthIndex) return
    const idx = Math.min(4, Math.floor((dt.getDate() - 1) / 7))
    buckets[idx].profit -= Number(e.amount || 0)
  })

  return buckets.map((bk) => ({
    label: bk.key,
    subLabel: bk.range,
    sales: Math.round(bk.sales),
    profit: Math.round(Math.max(0, bk.profit)),
    netProfit: Math.round(bk.profit),
    bills: bk.bills,
  }))
}

export function buildYearlyMonthTrend(bills, expenses, productMap, year) {
  return MONTH_SHORT.map((m, idx) => {
    const mBills = bills.filter((b) => {
      const dt = parseAnyDate(b.date)
      return dt && dt.getFullYear() === year && dt.getMonth() === idx
    })
    const mExp = expenses.filter((e) => {
      const dt = parseAnyDate(e.date)
      return dt && dt.getFullYear() === year && dt.getMonth() === idx
    })
    const metrics = computeMetricsForBills(mBills, mExp, productMap)
    return {
      label: m,
      subLabel: String(year),
      sales: metrics.sales,
      profit: Math.max(0, metrics.profit),
      netProfit: metrics.profit,
      bills: metrics.billsCount,
    }
  })
}

export function buildMonthlySummaryRows(bills, expenses, productMap, year) {
  const rows = []
  for (let m = 11; m >= 0; m--) {
    const mBills = bills.filter((b) => {
      const dt = parseAnyDate(b.date)
      return dt && dt.getFullYear() === year && dt.getMonth() === m
    })
    const mExp = expenses.filter((e) => {
      const dt = parseAnyDate(e.date)
      return dt && dt.getFullYear() === year && dt.getMonth() === m
    })
    const metrics = computeMetricsForBills(mBills, mExp, productMap)
    rows.push({
      id: `${year}-${String(m + 1).padStart(2, '0')}`,
      year,
      monthIndex: m,
      label: formatMonthShort(year, m),
      ...metrics,
    })
  }
  return rows
}

export function buildYearlySummaryRows(bills, expenses, productMap, years) {
  return [...years]
    .sort((a, b) => b - a)
    .map((yr) => {
      const yBills = bills.filter((b) => {
        const dt = parseAnyDate(b.date)
        return dt && dt.getFullYear() === yr
      })
      const yExp = expenses.filter((e) => {
        const dt = parseAnyDate(e.date)
        return dt && dt.getFullYear() === yr
      })
      const metrics = computeMetricsForBills(yBills, yExp, productMap)
      return {
        id: String(yr),
        year: yr,
        label: String(yr),
        ...metrics,
      }
    })
}

export function formatNumIN(val) {
  return Number(val || 0).toLocaleString('en-IN')
}

export function exportBillsToCsv(bills, prefix = 'INV', fileTag = '') {
  const header = ['Bill No', 'Date', 'Time', 'Customer', 'Mobile', 'Mode', 'Status', 'Total', 'Paid', 'Due']
  const rows = bills.map((b) => [
    `${prefix}-${b.id}`,
    b.date,
    b.time,
    `"${(b.customer || '').replace(/"/g, '""')}"`,
    b.mobile || '',
    b.mode,
    b.status,
    b.total,
    b.paid,
    b.due,
  ])
  const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `smart-store-report${fileTag ? `-${fileTag}` : ''}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportSummaryToExcel({ title, headers, rows, fileName }) {
  const thead = `<tr>${headers
    .map(
      (h) =>
        `<th style="background:#0b7a2a;color:#ffffff;padding:8px 12px;border:1px solid #cbd5e1;font-family:Arial,sans-serif;font-size:12px;">${h}</th>`
    )
    .join('')}</tr>`
  const tbody = rows
    .map(
      (r, idx) =>
        `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f4fbf5'};">${r
          .map(
            (cell) =>
              `<td style="padding:7px 12px;border:1px solid #e2e8f0;font-family:Arial,sans-serif;font-size:12px;">${cell}</td>`
          )
          .join('')}</tr>`
    )
    .join('')

  const html = `<html><head><meta charset="utf-8" /></head><body><h3 style="font-family:Arial,sans-serif;color:#0b6f24;">${title}</h3><table style="border-collapse:collapse;">${thead}${tbody}</table></body></html>`
  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName || 'smart-store-report'}.xls`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
