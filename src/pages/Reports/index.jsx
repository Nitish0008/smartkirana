import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { ProductThumb } from '../../components/common/ProductThumb'
import { formatINR } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { formatQty } from '../../utils/quantity'
import {
  buildDueReminderSmsUrl,
  buildDueReminderWhatsAppUrl,
  getStoreCustomers,
} from '../Customers/customers.service'
import { getStorePurchases } from '../Purchases/purchases.service'
import { getStoreBills } from '../RecentBills/bills.service'
import { getStockStatus, getStoreProducts } from '../Stock/stock.service'
import { PaymentModeDonut } from './components/PaymentModeDonut'
import { ReportTrendChart } from './components/ReportTrendChart'
import {
  addStoreExpense,
  buildMonthlySummaryRows,
  buildWeeklyTrend,
  buildYearlyMonthTrend,
  buildYearlySummaryRows,
  computeMetricsForBills,
  deleteStoreExpense,
  exportBillsToCsv,
  exportSummaryToExcel,
  formatMonthShort,
  formatNumIN,
  getMonthDateRangeLabel,
  getStoreExpenses,
  isSameDay,
  parseAnyDate,
} from './reports.service'

const MAIN_TABS = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-table-cells-large' },
  { id: 'sales', label: 'Sales', icon: 'fa-solid fa-cart-shopping' },
  { id: 'collection', label: 'Collection', icon: 'fa-solid fa-coins' },
  { id: 'purchase', label: 'Purchase', icon: 'fa-solid fa-box-archive' },
  { id: 'inventory', label: 'Inventory', icon: 'fa-solid fa-cubes' },
]

const QUICK_REPORTS = [
  { id: 'sales', label: 'Sales\nReport', icon: 'fa-solid fa-chart-column', bg: 'bg-[#e6f7ea]', text: 'text-[#0b7a2a]' },
  { id: 'collection', label: 'Collection\nReport', icon: 'fa-solid fa-coins', bg: 'bg-[#e6f2ff]', text: 'text-[#0284c7]' },
  { id: 'collection', label: 'Due\nReport', icon: 'fa-regular fa-clock', bg: 'bg-[#fff4e2]', text: 'text-[#d97706]', jump: 'due' },
  { id: 'purchase', label: 'Purchase\nReport', icon: 'fa-solid fa-cart-shopping', bg: 'bg-[#f1ecff]', text: 'text-[#7c3aed]' },
  { id: 'inventory', label: 'Stock\nReport', icon: 'fa-solid fa-cubes', bg: 'bg-[#e6faf6]', text: 'text-[#0f766e]' },
  { id: 'profit', label: 'Profit\n& Loss', icon: 'fa-solid fa-arrow-trend-up', bg: 'bg-[#fdecf2]', text: 'text-[#db2777]' },
]

const EXPENSE_CATEGORIES = ['Utilities', 'Rent', 'Staff Salary', 'Operations', 'Transport', 'Other']

function KpiMiniCard({ icon, iconBg, iconColor, cardBg, borderColor, title, value, valueColor = 'text-slate-900', sub, subColor = 'text-slate-500' }) {
  return (
    <div className={cn('min-w-0 rounded-2xl border p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]', cardBg, borderColor)}>
      <div className="flex items-center gap-1.5">
        <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-lg', iconBg, iconColor)}>
          <i className={`${icon} text-[11px]`} aria-hidden="true" />
        </span>
        <p className="truncate text-[11px] font-bold leading-tight text-slate-700">
          {title}
        </p>
      </div>
      <p className={cn('mt-2 truncate text-[17px] font-extrabold leading-tight sm:text-[18px]', valueColor)}>
        {value}
      </p>
      <p className={cn('mt-1 truncate text-[10px] font-semibold', subColor)}>
        {sub}
      </p>
    </div>
  )
}

export default function ReportsPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId
  const prefix = session?.billPrefix || 'INV'

  const now = useMemo(() => new Date(), [])
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()

  const bills = useMemo(() => getStoreBills(storeId), [storeId])
  const customers = useMemo(() => getStoreCustomers(storeId), [storeId])
  const products = useMemo(() => getStoreProducts(storeId), [storeId])
  const purchases = useMemo(() => getStorePurchases(storeId), [storeId])
  const [expenses, setExpenses] = useState(() => getStoreExpenses(storeId))

  const [tab, setTab] = useState('overview')
  const [periodMode, setPeriodMode] = useState('THIS_MONTH') // 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_YEAR' | 'CUSTOM_MONTH'
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)
  const [summaryMode, setSummaryMode] = useState('MONTHLY') // 'MONTHLY' | 'YEARLY'
  const [summaryYear, setSummaryYear] = useState(currentYear)
  const [showAllMonths, setShowAllMonths] = useState(false)

  const [expenseOpen, setExpenseOpen] = useState(false)
  const [expForm, setExpForm] = useState({
    title: '',
    category: 'Utilities',
    amount: '',
    date: now.toISOString().slice(0, 10),
  })
  const [expError, setExpError] = useState('')
  const [toast, setToast] = useState('')

  useBodyScrollLock(expenseOpen)

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2600)
  }

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products]
  )

  // Available years discovered across data + current & previous year
  const availableYears = useMemo(() => {
    const yrs = new Set([currentYear, currentYear - 1])
    bills.forEach((b) => {
      const dt = parseAnyDate(b.date)
      if (dt) yrs.add(dt.getFullYear())
    })
    purchases.forEach((p) => {
      const dt = parseAnyDate(p.date)
      if (dt) yrs.add(dt.getFullYear())
    })
    expenses.forEach((e) => {
      const dt = parseAnyDate(e.date)
      if (dt) yrs.add(dt.getFullYear())
    })
    return Array.from(yrs).sort((a, b) => b - a)
  }, [bills, purchases, expenses, currentYear])

  // Active target month/year resolved from periodMode
  const activePeriod = useMemo(() => {
    if (periodMode === 'LAST_MONTH') {
      const d = new Date(currentYear, currentMonth - 1, 1)
      return {
        kind: 'MONTH',
        year: d.getFullYear(),
        month: d.getMonth(),
        shortLabel: 'Last Month',
        dateRange: getMonthDateRangeLabel(d.getFullYear(), d.getMonth()),
      }
    }
    if (periodMode === 'THIS_YEAR') {
      return {
        kind: 'YEAR',
        year: selectedYear,
        month: null,
        shortLabel: `${selectedYear}`,
        dateRange: `01 Jan ${selectedYear} – 31 Dec ${selectedYear}`,
      }
    }
    if (periodMode === 'CUSTOM_MONTH') {
      return {
        kind: 'MONTH',
        year: selectedYear,
        month: selectedMonth,
        shortLabel: formatMonthShort(selectedYear, selectedMonth),
        dateRange: getMonthDateRangeLabel(selectedYear, selectedMonth),
      }
    }
    return {
      kind: 'MONTH',
      year: currentYear,
      month: currentMonth,
      shortLabel: 'This Month',
      dateRange: getMonthDateRangeLabel(currentYear, currentMonth),
    }
  }, [periodMode, currentYear, currentMonth, selectedYear, selectedMonth])

  // Filter bills, purchases, expenses for active period
  const matchPeriod = (dateStr) => {
    const dt = parseAnyDate(dateStr)
    if (!dt) return false
    if (activePeriod.kind === 'YEAR') {
      return dt.getFullYear() === activePeriod.year
    }
    return dt.getFullYear() === activePeriod.year && dt.getMonth() === activePeriod.month
  }

  const periodBills = useMemo(
    () => bills.filter((b) => matchPeriod(b.date)),
    [bills, activePeriod]
  )
  const periodExpenses = useMemo(
    () => expenses.filter((e) => matchPeriod(e.date)),
    [expenses, activePeriod]
  )
  const periodPurchases = useMemo(
    () => purchases.filter((p) => matchPeriod(p.date)),
    [purchases, activePeriod]
  )

  // Today metrics (plus yesterday comparison)
  const todayStats = useMemo(() => {
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    const todayBills = bills.filter((b) => isSameDay(parseAnyDate(b.date), now))
    const todayExp = expenses.filter((e) => isSameDay(parseAnyDate(e.date), now))
    const yestBills = bills.filter((b) => isSameDay(parseAnyDate(b.date), yesterday))
    const yestExp = expenses.filter((e) => isSameDay(parseAnyDate(e.date), yesterday))
    const today = computeMetricsForBills(todayBills, todayExp, productMap)
    const yest = computeMetricsForBills(yestBills, yestExp, productMap)
    const diffPct =
      yest.sales > 0 ? Math.round(((today.sales - yest.sales) / yest.sales) * 1000) / 10 : null
    return { ...today, diffPct }
  }, [bills, expenses, productMap, now])

  // Period metrics
  const periodStats = useMemo(
    () => computeMetricsForBills(periodBills, periodExpenses, productMap),
    [periodBills, periodExpenses, productMap]
  )

  // Sales Trend points (Weekly W1–W5 for a month, Monthly Jan–Dec for a year)
  const trendPoints = useMemo(() => {
    if (activePeriod.kind === 'YEAR') {
      return buildYearlyMonthTrend(bills, expenses, productMap, activePeriod.year)
    }
    return buildWeeklyTrend(
      bills,
      expenses,
      productMap,
      activePeriod.year,
      activePeriod.month
    )
  }, [bills, expenses, productMap, activePeriod])

  // Summary table rows (Monthly or Yearly)
  const monthlySummaryRows = useMemo(
    () => buildMonthlySummaryRows(bills, expenses, productMap, summaryYear),
    [bills, expenses, productMap, summaryYear]
  )
  const yearlySummaryRows = useMemo(
    () => buildYearlySummaryRows(bills, expenses, productMap, availableYears),
    [bills, expenses, productMap, availableYears]
  )

  const visibleMonthlyRows = useMemo(() => {
    if (showAllMonths) return monthlySummaryRows
    // Show latest 4 months up to current month (for current year) or last 4 months
    if (summaryYear === currentYear) {
      const startIdx = Math.max(0, 11 - currentMonth)
      return monthlySummaryRows.slice(startIdx, startIdx + 4)
    }
    return monthlySummaryRows.slice(0, 4)
  }, [monthlySummaryRows, showAllMonths, summaryYear, currentYear, currentMonth])

  // Purchase & Inventory summaries
  const purchaseStats = useMemo(() => {
    const total = periodPurchases.reduce((s, p) => s + Number(p.total || 0), 0)
    const paid = periodPurchases.reduce((s, p) => s + Number(p.paid || 0), 0)
    const due = periodPurchases.reduce((s, p) => s + Number(p.due || 0), 0)
    return { total: Math.round(total), paid: Math.round(paid), due: Math.round(due), count: periodPurchases.length }
  }, [periodPurchases])

  const inventoryStats = useMemo(() => {
    const buyVal = Math.round(products.reduce((s, p) => s + p.stock * p.purchasePrice, 0))
    const sellVal = Math.round(products.reduce((s, p) => s + p.stock * p.sellingPrice, 0))
    const alerts = products.filter((p) => getStockStatus(p) !== 'OK')
    return { buyVal, sellVal, potential: sellVal - buyVal, alerts }
  }, [products])

  const dueCustomers = useMemo(
    () => customers.filter((c) => (c.dueBalance || 0) > 0),
    [customers]
  )

  const handlePeriodDropdown = (val) => {
    if (val === 'THIS_MONTH') {
      setPeriodMode('THIS_MONTH')
      setSelectedYear(currentYear)
      setSelectedMonth(currentMonth)
    } else if (val === 'LAST_MONTH') {
      const d = new Date(currentYear, currentMonth - 1, 1)
      setPeriodMode('LAST_MONTH')
      setSelectedYear(d.getFullYear())
      setSelectedMonth(d.getMonth())
    } else if (val === 'THIS_YEAR') {
      setPeriodMode('THIS_YEAR')
      setSelectedYear(summaryYear)
    }
  }

  const handleSelectMonthRow = (row) => {
    setPeriodMode(
      row.year === currentYear && row.monthIndex === currentMonth
        ? 'THIS_MONTH'
        : 'CUSTOM_MONTH'
    )
    setSelectedYear(row.year)
    setSelectedMonth(row.monthIndex)
    showToast(`Showing report for ${row.label}`)
  }

  const handleSelectYearRow = (row) => {
    setPeriodMode('THIS_YEAR')
    setSelectedYear(row.year)
    setSummaryYear(row.year)
    showToast(`Showing yearly report for ${row.year}`)
  }

  const handleExportExcel = () => {
    if (summaryMode === 'MONTHLY') {
      exportSummaryToExcel({
        title: `${session?.storeName || 'Smart Store'} — Monthly Summary (${summaryYear})`,
        headers: ['Month', 'Sales (₹)', 'Collection (₹)', 'Due (₹)', 'Profit (₹)', 'Bills'],
        rows: monthlySummaryRows.map((r) => [r.label, r.sales, r.collection, r.due, r.profit, r.billsCount]),
        fileName: `smart-store-monthly-report-${summaryYear}`,
      })
    } else {
      exportSummaryToExcel({
        title: `${session?.storeName || 'Smart Store'} — Yearly Summary`,
        headers: ['Year', 'Sales (₹)', 'Collection (₹)', 'Due (₹)', 'Profit (₹)', 'Bills'],
        rows: yearlySummaryRows.map((r) => [r.label, r.sales, r.collection, r.due, r.profit, r.billsCount]),
        fileName: 'smart-store-yearly-report',
      })
    }
    showToast('Excel report downloaded!')
  }

  const handleExportCsv = () => {
    exportBillsToCsv(periodBills, prefix, activePeriod.shortLabel.toLowerCase().replace(/\s+/g, '-'))
    showToast('CSV report downloaded!')
  }

  const handleAddExpense = (e) => {
    e.preventDefault()
    try {
      const next = addStoreExpense(storeId, expForm)
      setExpenses(next)
      setExpForm({
        title: '',
        category: 'Utilities',
        amount: '',
        date: now.toISOString().slice(0, 10),
      })
      setExpError('')
      setExpenseOpen(false)
      showToast('Expense added to Profit & Loss report')
    } catch (err) {
      setExpError(err.message)
    }
  }

  const handleDeleteExpense = (id) => {
    setExpenses(deleteStoreExpense(storeId, id))
    showToast('Expense removed')
  }

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      {/* Header Title Row + Period Dropdown (matching screenshot!) */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 pt-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e3f5e7] text-[#0b7a2a]">
            <i className="fa-solid fa-chart-simple text-xl" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[19px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[22px]">
              Reports &amp; Analytics
            </h1>
            <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
              View sales, collection, profits and more in detail
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="relative inline-flex items-center">
            <i
              className="fa-regular fa-calendar pointer-events-none absolute left-3 text-xs text-[#0b7a2a]"
              aria-hidden="true"
            />
            <select
              value={periodMode === 'CUSTOM_MONTH' ? 'CUSTOM_MONTH' : periodMode}
              onChange={(e) => handlePeriodDropdown(e.target.value)}
              className="h-9 cursor-pointer appearance-none rounded-full border border-slate-200 bg-white pl-8 pr-7 text-[11.5px] font-extrabold text-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.05)] focus:border-[#0b7a2a] focus:outline-none"
              aria-label="Select report period"
            >
              <option value="THIS_MONTH">This Month</option>
              <option value="LAST_MONTH">Last Month</option>
              <option value="THIS_YEAR">This Year ({selectedYear})</option>
              {periodMode === 'CUSTOM_MONTH' && (
                <option value="CUSTOM_MONTH">{activePeriod.shortLabel}</option>
              )}
            </select>
            <i
              className="fa-solid fa-chevron-down pointer-events-none absolute right-2.5 text-[9px] text-slate-500"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-[10px] font-semibold text-slate-500">
            {activePeriod.dateRange}
          </p>
        </div>
      </div>

      {/* Horizontal 5-Tab Pill Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {MAIN_TABS.map((t) => {
          const isActive = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-extrabold transition',
                isActive
                  ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white shadow-[0_4px_12px_rgba(11,122,42,0.22)]'
                  : 'border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50'
              )}
            >
              <i className={`${t.icon} text-[11px]`} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          )
        })}
        {tab === 'profit' && (
          <button
            type="button"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#0b7a2a] bg-[#0b7a2a] px-3.5 py-2 text-[11.5px] font-extrabold text-white shadow-[0_4px_12px_rgba(11,122,42,0.22)]"
          >
            <i className="fa-solid fa-arrow-trend-up text-[11px]" aria-hidden="true" />
            <span>Profit &amp; Loss</span>
          </button>
        )}
      </div>

      {/* ==================== TAB 1: OVERVIEW (matching screenshot!) ==================== */}
      {tab === 'overview' && (
        <div className="space-y-3.5">
          {/* 2 Rows × 4 Pastel KPI Cards */}
          <div className="space-y-2.5">
            {/* Row 1: Today */}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
              <KpiMiniCard
                icon="fa-regular fa-calendar-check"
                iconBg="bg-[#ccefd5]"
                iconColor="text-[#0b7a2a]"
                cardBg="bg-[#eefaf1]"
                borderColor="border-[#d3eed9]"
                title="Today Sales"
                value={formatINR(todayStats.sales)}
                sub={
                  todayStats.diffPct !== null
                    ? `${todayStats.diffPct >= 0 ? '▲ +' : '▼ '}${todayStats.diffPct}% vs Yesterday`
                    : `${todayStats.billsCount} bills today`
                }
                subColor={todayStats.diffPct !== null && todayStats.diffPct < 0 ? 'text-rose-600' : 'text-[#0b7a2a]'}
              />
              <KpiMiniCard
                icon="fa-solid fa-wallet"
                iconBg="bg-[#d1e7ff]"
                iconColor="text-[#0284c7]"
                cardBg="bg-[#eef6ff]"
                borderColor="border-[#d5e7ff]"
                title="Today Collection"
                value={formatINR(todayStats.collection)}
                sub={`${todayStats.billsCount} bills`}
              />
              <KpiMiniCard
                icon="fa-regular fa-clock"
                iconBg="bg-[#ffe6b8]"
                iconColor="text-[#d97706]"
                cardBg="bg-[#fff7e8]"
                borderColor="border-[#fde3b9]"
                title="Today Due"
                value={formatINR(todayStats.due)}
                sub={`${todayStats.dueCustomersCount} customers`}
              />
              <KpiMiniCard
                icon="fa-solid fa-arrow-trend-up"
                iconBg="bg-[#e3d9ff]"
                iconColor="text-[#7c3aed]"
                cardBg="bg-[#f4f0ff]"
                borderColor="border-[#e2d8ff]"
                title="Today Profit"
                value={formatINR(todayStats.profit)}
                sub={todayStats.sales > 0 ? `${todayStats.marginPct.toFixed(1)}% margin` : 'No sales yet'}
                subColor={todayStats.profit >= 0 ? 'text-[#0b7a2a]' : 'text-rose-600'}
              />
            </div>

            {/* Row 2: Selected Period / Month */}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
              <KpiMiniCard
                icon="fa-solid fa-cart-shopping"
                iconBg="bg-[#ccefd5]"
                iconColor="text-[#0b7a2a]"
                cardBg="bg-[#eefaf1]"
                borderColor="border-[#d3eed9]"
                title={`${activePeriod.shortLabel} Sales`}
                value={formatINR(periodStats.sales)}
                sub={`${periodStats.billsCount} bills`}
              />
              <KpiMiniCard
                icon="fa-regular fa-credit-card"
                iconBg="bg-[#d1e7ff]"
                iconColor="text-[#0284c7]"
                cardBg="bg-[#eef6ff]"
                borderColor="border-[#d5e7ff]"
                title={`${activePeriod.shortLabel} Collection`}
                value={formatINR(periodStats.collection)}
                sub={`${periodStats.collectionPct.toFixed(1)}% collected`}
              />
              <KpiMiniCard
                icon="fa-regular fa-clock"
                iconBg="bg-[#ffe6b8]"
                iconColor="text-[#d97706]"
                cardBg="bg-[#fff7e8]"
                borderColor="border-[#fde3b9]"
                title={`${activePeriod.shortLabel} Due`}
                value={formatINR(periodStats.due)}
                sub={`${periodStats.dueCustomersCount} customers`}
              />
              <KpiMiniCard
                icon="fa-solid fa-chart-column"
                iconBg="bg-[#e3d9ff]"
                iconColor="text-[#7c3aed]"
                cardBg="bg-[#f4f0ff]"
                borderColor="border-[#e2d8ff]"
                title={`${activePeriod.shortLabel} Profit`}
                value={formatINR(periodStats.profit)}
                sub={periodStats.sales > 0 ? `${periodStats.marginPct.toFixed(1)}% margin` : '0.0% margin'}
                subColor={periodStats.profit >= 0 ? 'text-slate-600' : 'text-rose-600'}
              />
            </div>
          </div>

          {/* Side-by-Side Analytics: Sales Trend + Payment Mode Donut */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="min-w-0 md:col-span-7">
              <ReportTrendChart title="Sales Trend" points={trendPoints} />
            </div>
            <div className="min-w-0 md:col-span-5">
              <PaymentModeDonut
                periodLabel={activePeriod.shortLabel}
                cash={periodStats.cash}
                upi={periodStats.upi}
                credit={periodStats.credit}
                collection={periodStats.collection}
              />
            </div>
          </div>

          {/* Monthly Summary / Yearly Summary Table Card */}
          <section className="rounded-[22px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setSummaryMode('MONTHLY')}
                  className={cn(
                    'cursor-pointer rounded-full px-3.5 py-1.5 text-[11.5px] font-extrabold transition',
                    summaryMode === 'MONTHLY'
                      ? 'bg-[#0b7a2a] text-white shadow-xs'
                      : 'text-slate-600'
                  )}
                >
                  Monthly Summary
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryMode('YEARLY')}
                  className={cn(
                    'cursor-pointer rounded-full px-3.5 py-1.5 text-[11.5px] font-extrabold transition',
                    summaryMode === 'YEARLY'
                      ? 'bg-[#0b7a2a] text-white shadow-xs'
                      : 'text-slate-600'
                  )}
                >
                  Yearly Summary
                </button>
              </div>

              {summaryMode === 'MONTHLY' && (
                <div className="relative inline-flex items-center">
                  <i
                    className="fa-regular fa-calendar pointer-events-none absolute left-2.5 text-[11px] text-[#0b7a2a]"
                    aria-hidden="true"
                  />
                  <select
                    value={summaryYear}
                    onChange={(e) => setSummaryYear(Number(e.target.value))}
                    className="h-8 cursor-pointer appearance-none rounded-full border border-slate-200 bg-white pl-7 pr-6 text-[11.5px] font-extrabold text-slate-800 focus:border-[#0b7a2a] focus:outline-none"
                    aria-label="Select summary year"
                  >
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <i
                    className="fa-solid fa-chevron-down pointer-events-none absolute right-2 text-[9px] text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-[12px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-600">
                    <th className="py-2 pl-2.5 pr-2">
                      {summaryMode === 'MONTHLY' ? 'Month' : 'Year'}
                    </th>
                    <th className="px-2 py-2 text-right">Sales (₹)</th>
                    <th className="px-2 py-2 text-right">Collection (₹)</th>
                    <th className="px-2 py-2 text-right">Due (₹)</th>
                    <th className="px-2 py-2 text-right">Profit (₹)</th>
                    <th className="py-2 pl-2 pr-2.5 text-right">Bills</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(summaryMode === 'MONTHLY' ? visibleMonthlyRows : yearlySummaryRows).map((row) => {
                    const isSelected =
                      summaryMode === 'MONTHLY'
                        ? activePeriod.kind === 'MONTH' &&
                          activePeriod.year === row.year &&
                          activePeriod.month === row.monthIndex
                        : activePeriod.kind === 'YEAR' && activePeriod.year === row.year

                    return (
                      <tr
                        key={row.id}
                        onClick={() =>
                          summaryMode === 'MONTHLY'
                            ? handleSelectMonthRow(row)
                            : handleSelectYearRow(row)
                        }
                        className={cn(
                          'cursor-pointer transition',
                          isSelected
                            ? 'bg-[#d9f3df] font-extrabold text-[#065221]'
                            : 'font-semibold text-slate-800 hover:bg-slate-50'
                        )}
                      >
                        <td className="py-2.5 pl-2.5 pr-2 rounded-l-xl">
                          {row.label}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {formatNumIN(row.sales)}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {formatNumIN(row.collection)}
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">
                          {formatNumIN(row.due)}
                        </td>
                        <td
                          className={cn(
                            'px-2 py-2.5 text-right tabular-nums',
                            row.profit < 0 && 'text-rose-600'
                          )}
                        >
                          {formatNumIN(row.profit)}
                        </td>
                        <td className="rounded-r-xl py-2.5 pl-2 pr-2.5 text-right tabular-nums">
                          {row.billsCount}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {summaryMode === 'MONTHLY' && (
              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">
                  Tap any month to load its KPIs &amp; charts
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllMonths((p) => !p)}
                  className="cursor-pointer font-bold text-[#0b7a2a] hover:underline"
                >
                  {showAllMonths ? 'Show recent 4' : 'Show all 12 months'}
                </button>
              </div>
            )}
          </section>

          {/* Quick Reports (6 pastel tiles matching screenshot!) */}
          <section className="rounded-[22px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <i className="fa-regular fa-file-lines text-sm text-[#0b7a2a]" aria-hidden="true" />
              <h2 className="text-[14px] font-extrabold text-slate-900">Quick Reports</h2>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {QUICK_REPORTS.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => setTab(qr.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-black/5 px-2 py-3 text-center transition active:scale-[0.97]',
                    qr.bg
                  )}
                >
                  <i className={`${qr.icon} text-lg ${qr.text}`} aria-hidden="true" />
                  <span className="whitespace-pre-line text-[10.5px] font-bold leading-tight text-slate-800">
                    {qr.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Export & Print Bar (PDF / Excel / CSV) */}
          <section className="flex flex-wrap items-center justify-between gap-2.5 rounded-[22px] border border-slate-100 bg-white px-4 py-3 shadow-[0_6px_22px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-print text-sm text-[#0b7a2a]" aria-hidden="true" />
              <span className="text-[13.5px] font-extrabold text-slate-900">
                Export &amp; Print
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 text-xs font-extrabold text-rose-600 transition hover:bg-rose-50"
              >
                <i className="fa-solid fa-file-pdf" aria-hidden="true" />
                PDF
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#b9e2c3] bg-white px-3.5 text-xs font-extrabold text-[#0b7a2a] transition hover:bg-[#eaf7ed]"
              >
                <i className="fa-solid fa-file-excel" aria-hidden="true" />
                Excel
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#b9e2c3] bg-white px-3.5 text-xs font-extrabold text-[#0b7a2a] transition hover:bg-[#eaf7ed]"
              >
                <i className="fa-solid fa-file-csv" aria-hidden="true" />
                CSV
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: SALES ==================== */}
      {tab === 'sales' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#066926] to-[#128a34] p-3.5 text-white">
              <p className="text-[10.5px] text-emerald-100">{activePeriod.shortLabel} Sales</p>
              <p className="mt-1 text-lg font-extrabold">{formatINR(periodStats.sales)}</p>
              <p className="text-[10px] text-emerald-100">{periodStats.billsCount} bills</p>
            </div>
            <div className="rounded-2xl border border-[#d3eedb] bg-[#f0fbf3] p-3.5">
              <p className="text-[10.5px] font-semibold text-[#0e7a28]">Collected</p>
              <p className="mt-1 text-lg font-extrabold text-[#0b6f24]">{formatINR(periodStats.collection)}</p>
              <p className="text-[10px] text-slate-500">{periodStats.collectionPct.toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl border border-[#d5e7ff] bg-[#f0f7ff] p-3.5">
              <p className="text-[10.5px] font-semibold text-sky-700">UPI QR</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">{formatINR(periodStats.upi)}</p>
            </div>
            <div className="rounded-2xl border border-[#fde7c6] bg-[#fff8ef] p-3.5">
              <p className="text-[10.5px] font-semibold text-amber-700">Due</p>
              <p className="mt-1 text-lg font-extrabold text-amber-800">{formatINR(periodStats.due)}</p>
            </div>
          </div>

          <ReportTrendChart title={`Sales Trend (${activePeriod.shortLabel})`} points={trendPoints} />

          <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Bills ({periodBills.length})
              </h2>
              <button
                type="button"
                onClick={handleExportCsv}
                className="cursor-pointer rounded-full bg-[#eaf7ed] px-3 py-1 text-xs font-bold text-[#0b7a2a]"
              >
                Export CSV
              </button>
            </div>

            {periodBills.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No bills recorded in {activePeriod.shortLabel}.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {periodBills.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{b.customer}</p>
                      <p className="text-[11px] text-slate-500">
                        {prefix}-{b.id} · {b.date} · {b.mode}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold text-slate-900">{formatINR(b.total)}</p>
                      <p
                        className={cn(
                          'text-[10px] font-bold',
                          b.due > 0 ? 'text-amber-700' : 'text-[#0e7a28]'
                        )}
                      >
                        {b.due > 0 ? `Due ${formatINR(b.due)}` : 'PAID'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 3: COLLECTION & DUE ==================== */}
      {tab === 'collection' && (
        <div className="space-y-3.5">
          <PaymentModeDonut
            periodLabel={activePeriod.shortLabel}
            cash={periodStats.cash}
            upi={periodStats.upi}
            credit={periodStats.credit}
            collection={periodStats.collection}
          />

          <div className="flex items-center justify-between rounded-2xl border border-[#fde7c6] bg-[#fff8ef] p-4">
            <div>
              <p className="text-xs font-semibold text-amber-700">Total Outstanding Due</p>
              <p className="mt-0.5 text-2xl font-extrabold text-amber-900">
                {formatINR(dueCustomers.reduce((s, c) => s + (c.dueBalance || 0), 0))}
              </p>
              <p className="text-[11px] text-amber-700/90">
                {dueCustomers.length} customers with pending balance
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('/customers')}
              className="cursor-pointer rounded-full bg-amber-600 px-3.5 py-2 text-xs font-bold text-white"
            >
              Manage Dues
            </button>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs">
            <h2 className="mb-3 text-sm font-extrabold text-slate-900">Customer Due List</h2>
            {dueCustomers.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                All customers have cleared their balances!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {dueCustomers.map((c) => {
                  const unpaidBills = bills.filter(
                    (b) =>
                      (b.due || 0) > 0 &&
                      (b.customerId === c.id || b.mobile === c.mobile || b.customer === c.name)
                  )
                  const params = {
                    customer: c,
                    dueBills: unpaidBills,
                    store: session,
                    billPrefix: prefix,
                  }
                  return (
                    <div key={c.id} className="space-y-2 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {c.mobile ? `+91 ${c.mobile}` : 'No mobile'}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-extrabold text-amber-800">
                          {formatINR(c.dueBalance)}
                        </span>
                      </div>

                      {unpaidBills.length > 0 && (
                        <div className="rounded-xl border border-[#fde7ca] bg-[#fffaf1] p-2.5 text-[11px] text-slate-600">
                          {unpaidBills.map((b) => (
                            <p key={b.id} className="leading-snug">
                              <strong className="text-slate-800">{prefix}-{b.id}:</strong>{' '}
                              {(b.items || [])
                                .map((it) => `${it.name} (${formatQty(it.qty, it.unit || 'pcs')})`)
                                .join(', ')}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <a
                          href={buildDueReminderWhatsAppUrl(params)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#e8f7ec] px-3 text-[11px] font-bold text-[#0e7a28]"
                        >
                          <i className="fa-brands fa-whatsapp text-xs" aria-hidden="true" />
                          WhatsApp
                        </a>
                        <a
                          href={buildDueReminderSmsUrl(params)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-sky-50 px-3 text-[11px] font-bold text-sky-700"
                        >
                          <i className="fa-solid fa-comment-sms text-xs" aria-hidden="true" />
                          SMS Text
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: PURCHASE ==================== */}
      {tab === 'purchase' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-[#e2d8ff] bg-[#f4f0ff] p-3.5">
              <p className="text-[10.5px] font-semibold text-[#7c3aed]">Total Purchases</p>
              <p className="mt-1 text-base font-extrabold text-slate-900 sm:text-lg">
                {formatINR(purchaseStats.total)}
              </p>
              <p className="text-[10px] text-slate-500">{purchaseStats.count} orders</p>
            </div>
            <div className="rounded-2xl border border-[#d3eedb] bg-[#eefaf1] p-3.5">
              <p className="text-[10.5px] font-semibold text-[#0b7a2a]">Paid</p>
              <p className="mt-1 text-base font-extrabold text-[#0b6f24] sm:text-lg">
                {formatINR(purchaseStats.paid)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#fde3b9] bg-[#fff7e8] p-3.5">
              <p className="text-[10.5px] font-semibold text-[#d97706]">Payable Due</p>
              <p className="mt-1 text-base font-extrabold text-amber-800 sm:text-lg">
                {formatINR(purchaseStats.due)}
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Purchase Entries ({periodPurchases.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate?.('/purchases')}
                className="cursor-pointer rounded-full bg-[#eaf7ed] px-3 py-1 text-xs font-bold text-[#0b7a2a]"
              >
                Open Purchases →
              </button>
            </div>

            {periodPurchases.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No purchases recorded in {activePeriod.shortLabel}.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {periodPurchases.map((p) => (
                  <div key={p.id} className="flex items-start justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{p.supplierName}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.invoiceNo || p.id} · {p.date} · {(p.items || []).length} items
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold text-slate-900">{formatINR(p.total)}</p>
                      <p
                        className={cn(
                          'text-[10px] font-bold',
                          p.due > 0 ? 'text-amber-700' : 'text-[#0e7a28]'
                        )}
                      >
                        {p.due > 0 ? `Due ${formatINR(p.due)}` : 'PAID'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 5: INVENTORY ==================== */}
      {tab === 'inventory' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-3.5">
              <p className="text-[10.5px] font-semibold text-slate-500">Stock Cost Value</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {formatINR(inventoryStats.buyVal)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#d3eedb] bg-[#f0fbf3] p-3.5">
              <p className="text-[10.5px] font-semibold text-[#0e7a28]">Est. Selling Value</p>
              <p className="mt-1 text-lg font-extrabold text-[#0b6f24]">
                {formatINR(inventoryStats.sellVal)}
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-[#d5e7ff] bg-[#f0f7ff] p-3.5 sm:col-span-1">
              <p className="text-[10.5px] font-semibold text-sky-700">Potential Profit</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {formatINR(inventoryStats.potential)}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Low &amp; Out of Stock ({inventoryStats.alerts.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate?.('/stock', { tab: 'entry' })}
                className="cursor-pointer rounded-full bg-[#e8f7ec] px-3 py-1 text-xs font-bold text-[#0e7a28]"
              >
                Restock Now
              </button>
            </div>

            {inventoryStats.alerts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                All products are well stocked!
              </p>
            ) : (
              <div className="space-y-2">
                {inventoryStats.alerts.map((p) => {
                  const status = getStockStatus(p)
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ProductThumb item={p} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {p.stock} / Min {p.minStock} {p.unit}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                          status === 'OUT'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        )}
                      >
                        {status === 'OUT' ? 'OUT' : 'LOW'}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PROFIT & LOSS (from Quick Reports) ==================== */}
      {tab === 'profit' && (
        <div className="space-y-3.5">
          <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Profit &amp; Loss ({activePeriod.shortLabel})
                </h2>
                <p className="text-xs text-slate-500">Revenue − Purchase Cost − Expenses</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-extrabold',
                  periodStats.profit >= 0
                    ? 'bg-[#e6f6ea] text-[#0e7a28]'
                    : 'bg-rose-100 text-rose-700'
                )}
              >
                {periodStats.marginPct.toFixed(1)}% Net Margin
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="text-slate-600">Total Revenue</span>
                <strong className="text-slate-900">{formatINR(periodStats.sales)}</strong>
              </div>
              <div className="flex justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="text-slate-600">Est. Purchase Cost (COGS)</span>
                <strong className="text-rose-600">- {formatINR(periodStats.cost)}</strong>
              </div>
              <div className="flex justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="text-slate-600">Store Expenses</span>
                <strong className="text-rose-600">- {formatINR(periodStats.expenseTotal)}</strong>
              </div>
              <div className="flex justify-between rounded-2xl bg-[#eaf6ec] px-4 py-3 text-base font-extrabold text-[#0b6f24]">
                <span>Net Profit</span>
                <span>{formatINR(periodStats.profit)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Store Expenses ({periodExpenses.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Total: {formatINR(periodStats.expenseTotal)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExpError('')
                  setExpenseOpen(true)
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#0b7a2a] px-3.5 text-xs font-bold text-white"
              >
                <i className="fa-solid fa-plus text-[10px]" aria-hidden="true" />
                Add Expense
              </button>
            </div>

            {periodExpenses.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No expenses recorded in {activePeriod.shortLabel}.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {periodExpenses.map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{exp.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {exp.category} · {exp.date}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-extrabold text-rose-600">
                        -{formatINR(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${exp.title}`}
                      >
                        <i className="fa-regular fa-trash-can text-xs" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {expenseOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setExpenseOpen(false)}
        >
          <form
            onSubmit={handleAddExpense}
            className="safe-bottom w-full max-w-md rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2.5 h-1 w-11 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Add Store Expense</h3>
              <button
                type="button"
                onClick={() => setExpenseOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            {expError && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {expError}
              </p>
            )}

            <div className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Expense Name (e.g., Shop Rent, Electricity)"
                value={expForm.title}
                onChange={(e) => setExpForm((p) => ({ ...p, title: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={expForm.category}
                  onChange={(e) => setExpForm((p) => ({ ...p, category: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  placeholder="Amount (₹)"
                  value={expForm.amount}
                  onChange={(e) => setExpForm((p) => ({ ...p, amount: e.target.value }))}
                  className="h-11 rounded-xl border border-slate-200 px-3.5 text-sm font-bold focus:border-[#0e7a28] focus:outline-none"
                />
              </div>
              <input
                type="date"
                value={expForm.date}
                onChange={(e) => setExpForm((p) => ({ ...p, date: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white"
              >
                Save Expense
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[70] w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
          <i className="fa-solid fa-circle-check mr-1.5 text-emerald-400" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="reports"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onNavNotice={(label) => showToast(`${label}`)}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="reports"
      showGreeting={false}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={(label) => showToast(`${label}`)}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
