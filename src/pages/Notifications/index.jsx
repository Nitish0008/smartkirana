import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { formatINR } from '../../data/dashboardMockData'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { getStoreCustomers } from '../Customers/customers.service'
import { getStoreBills } from '../RecentBills/bills.service'
import { getStockStatus, getStoreProducts } from '../Stock/stock.service'
import { getStoreSuppliers } from '../Suppliers/suppliers.service'

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'STOCK', label: 'Stock Alerts' },
  { id: 'DUE', label: 'Due & Pay' },
  { id: 'SALES', label: 'Sales' },
]

function readKey(storeId) {
  return `smart_store_read_alerts_${storeId || 'default'}_v1`
}

export default function NotificationsPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId

  const [filter, setFilter] = useState('ALL')
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem(readKey(storeId)) || '[]')
    } catch {
      return []
    }
  })

  const alerts = useMemo(() => {
    const products = getStoreProducts(storeId)
    const customers = getStoreCustomers(storeId)
    const suppliers = getStoreSuppliers(storeId)
    const bills = getStoreBills(storeId)

    const list = []

    // Out of stock & Low stock alerts
    products.forEach((p) => {
      const status = getStockStatus(p)
      if (status === 'OUT') {
        list.push({
          id: `out-${p.id}`,
          category: 'STOCK',
          tone: 'rose',
          icon: 'fa-solid fa-box-open',
          title: `Out of Stock: ${p.name}`,
          message: `Currently 0 ${p.unit} remaining (Min alert: ${p.minStock} ${p.unit}). Restock soon.`,
          actionLabel: 'Restock',
          route: '/stock',
          routeOpts: { tab: 'entry' },
        })
      } else if (status === 'LOW') {
        list.push({
          id: `low-${p.id}`,
          category: 'STOCK',
          tone: 'amber',
          icon: 'fa-solid fa-triangle-exclamation',
          title: `Low Stock: ${p.name}`,
          message: `Only ${p.stock} ${p.unit} left (Min alert: ${p.minStock} ${p.unit}).`,
          actionLabel: 'Stock In',
          route: '/stock',
          routeOpts: { tab: 'entry' },
        })
      }
    })

    // Customer pending dues
    customers
      .filter((c) => (c.dueBalance || 0) > 0)
      .forEach((c) => {
        list.push({
          id: `due-${c.id}`,
          category: 'DUE',
          tone: 'orange',
          icon: 'fa-solid fa-user-clock',
          title: `Pending Due: ${c.name}`,
          message: `${formatINR(c.dueBalance)} due balance pending. Send a WhatsApp or SMS reminder.`,
          actionLabel: 'Remind',
          route: '/customers',
        })
      })

    // Supplier payables
    suppliers
      .filter((s) => (s.pendingPayable || 0) > 0)
      .forEach((s) => {
        list.push({
          id: `pay-${s.id}`,
          category: 'DUE',
          tone: 'sky',
          icon: 'fa-solid fa-truck',
          title: `Supplier Payable: ${s.name}`,
          message: `${formatINR(s.pendingPayable)} payment pending to distributor.`,
          actionLabel: 'View',
          route: '/suppliers',
        })
      })

    // Sales summary alert
    const totalSales = bills.reduce((sum, b) => sum + (b.total || 0), 0)
    list.push({
      id: `sales-summary-${bills.length}`,
      category: 'SALES',
      tone: 'green',
      icon: 'fa-solid fa-chart-line',
      title: 'Sales Summary Update',
      message: `${bills.length} bills recorded totaling ${formatINR(totalSales)}.`,
      actionLabel: 'Reports',
      route: '/reports',
    })

    return list
  }, [storeId])

  const markRead = (id) => {
    if (readIds.includes(id)) return
    const next = [...readIds, id]
    setReadIds(next)
    window.localStorage.setItem(readKey(storeId), JSON.stringify(next))
  }

  const markAllRead = () => {
    const next = alerts.map((a) => a.id)
    setReadIds(next)
    window.localStorage.setItem(readKey(storeId), JSON.stringify(next))
  }

  const unreadCount = alerts.filter((a) => !readIds.includes(a.id)).length
  const filtered = alerts.filter((a) => filter === 'ALL' || a.category === filter)

  const TONE_MAP = {
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
    orange: 'bg-orange-50 text-orange-600',
    sky: 'bg-sky-50 text-sky-600',
    green: 'bg-[#e6f6ea] text-[#0e7a28]',
  }

  const content = (
    <div className="w-full max-w-full space-y-3 pb-6 sm:space-y-4">
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065221] via-[#0c7a2e] to-[#209941] px-4 pb-8 pt-4 text-white lg:px-6 lg:pb-6 lg:pt-5">
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-extrabold leading-tight lg:text-2xl">
                Notifications
              </h1>
              <p className="mt-0.5 text-xs text-emerald-100">
                {unreadCount > 0 ? `${unreadCount} unread alerts` : 'All caught up!'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="cursor-pointer rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm"
              >
                Mark all read
              </button>
            )}
          </div>
          <svg
            viewBox="0 0 390 24"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 -bottom-px h-[20px] w-full lg:hidden"
            aria-hidden="true"
          >
            <path d="M0,22 Q195,-2 390,22 L390,24 L0,24 Z" fill="#edf5f0" />
          </svg>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              'shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[11.5px] font-bold transition',
              filter === f.id
                ? 'border-[#0b7a2a] bg-[#0b7a2a] text-white'
                : 'border-slate-200 bg-white text-slate-600'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <i className="fa-regular fa-bell-slash mb-2 text-2xl text-slate-300" aria-hidden="true" />
            <p className="text-sm font-bold text-slate-700">No alerts in this filter</p>
          </div>
        ) : (
          filtered.map((alert) => {
            const isRead = readIds.includes(alert.id)
            return (
              <div
                key={alert.id}
                onClick={() => markRead(alert.id)}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.03)] transition',
                  isRead
                    ? 'border-slate-100 bg-white/80 opacity-80'
                    : 'border-[#c8e7ce] bg-white'
                )}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_MAP[alert.tone]}`}
                >
                  <i className={`${alert.icon} text-base`} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-extrabold text-slate-900">
                      {alert.title}
                    </p>
                    {!isRead && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0e7a28]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-slate-600">
                    {alert.message}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      markRead(alert.id)
                      onNavigate?.(alert.route, alert.routeOpts)
                    }}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#eaf7ed] px-3 py-1 text-[11px] font-bold text-[#0e7a28]"
                  >
                    {alert.actionLabel}
                    <i className="fa-solid fa-arrow-right text-[9px]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="notifications"
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="notifications"
      showGreeting={false}
      showBack
      onBack={() => onNavigate?.('/dashboard')}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
