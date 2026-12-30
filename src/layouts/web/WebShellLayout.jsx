import { useState } from 'react'
import { Badge } from '../../components/common/Badge'
import { usePWAInstall } from '../../hooks/usePWAInstall'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'fa-solid fa-house', route: '/dashboard', tileClass: 'bg-[#e6f6ea] text-[#0b7a2a]' },
  { id: 'new-bill', label: 'Create New Bill', icon: 'fa-solid fa-file-circle-plus', route: '/new-bill', tileClass: 'bg-[#e6f6ea] text-[#0e7a28]' },
  { id: 'bills', label: 'Recent Bills', icon: 'fa-solid fa-receipt', route: '/bills', tileClass: 'bg-[#e6f2ff] text-[#2563eb]' },
  { id: 'stock', label: 'Items & Stock', icon: 'fa-solid fa-cubes', route: '/stock', tileClass: 'bg-[#fff4e2] text-[#ea7a12]' },
  { id: 'customers', label: 'Customers & Due', icon: 'fa-solid fa-users', route: '/customers', tileClass: 'bg-[#f1ecff] text-[#7c3aed]' },
  { id: 'suppliers', label: 'Suppliers', icon: 'fa-solid fa-truck', route: '/suppliers', tileClass: 'bg-[#fdecf2] text-[#e11d60]' },
  { id: 'purchases', label: 'Purchases', icon: 'fa-solid fa-cart-shopping', route: '/purchases', tileClass: 'bg-[#e8f4ff] text-[#1d7dfa]' },
  { id: 'expenses', label: 'Expenses', icon: 'fa-solid fa-wallet', route: '/expenses', tileClass: 'bg-[#fff5e2] text-[#d97706]' },
  { id: 'reports', label: 'Profit & Reports', icon: 'fa-solid fa-chart-column', route: '/reports', tileClass: 'bg-[#f2edff] text-[#7c3aed]' },
  { id: 'settings', label: 'Store Settings', icon: 'fa-solid fa-gear', route: '/settings', tileClass: 'bg-[#fdecee] text-[#dc2626]' },
]

export function WebShellLayout({
  store,
  activeNav = 'dashboard',
  onNavigate,
  onLogout,
  onNavNotice,
  alertCount = 0,
  children,
}) {
  const { canInstall, isOnline, promptInstall } = usePWAInstall()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const initials = (store?.ownerName || 'O')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className={`min-h-screen bg-[#f5f8f6] transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:grid ${
        sidebarOpen ? 'lg:grid-cols-[268px_1fr]' : 'lg:grid-cols-[0px_1fr]'
      }`}
    >
      {/* Left Sidebar (Smooth Slide/Collapse) */}
      <aside
        className={`sticky top-0 flex h-screen flex-col overflow-hidden border-r border-slate-200/80 bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div className="border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#075f25] to-[#148a34] text-white shadow-sm">
              <i className="fa-solid fa-store text-base" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-extrabold text-slate-900">
                Smart Store
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500">
                All-in-One Manager
              </p>
            </div>
          </div>

          {/* Active Store & Owner Card */}
          <div className="mt-4 rounded-2xl border border-[#dceee0] bg-[#f2faf3] p-3">
            <p className="truncate text-[13px] font-bold text-slate-900">
              {store?.storeName || 'My Store'}
            </p>
            <p className="truncate text-xs font-semibold text-[#0e7a28]">
              Owner: {store?.ownerName || 'Store Owner'}
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-1 text-[10.5px] text-slate-500">
              <span className="truncate">{store?.businessType || 'Retail'}</span>
              <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-slate-600">
                {store?.storeId?.slice(0, 12)}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3 text-[12px]">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeNav
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.route) {
                    onNavigate?.(item.route)
                  } else {
                    onNavNotice?.(item.label)
                  }
                }}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-2 py-1.5 text-left transition ${
                  isActive
                    ? 'border-[#b9e4c2] bg-[#dcf3e0] font-bold text-[#07581d]'
                    : 'border-transparent bg-transparent font-medium text-slate-700 hover:border-slate-200/70 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? 'bg-[#0b7a2a] text-white' : item.tileClass
                  }`}
                >
                  <i className={`${item.icon} text-[11px]`} aria-hidden="true" />
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.id === 'stock' && alertCount > 0 && (
                  <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                    {alertCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-3">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ebf7ed] px-3.5 py-2 text-xs font-bold text-[#0e7a28] transition hover:bg-[#ddf1e1]"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Install Desktop App
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-[#fdf1f1] px-3.5 py-2.5 text-xs font-bold text-[#b91c1c] transition hover:bg-rose-100"
          >
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
            Sign Out
          </button>
          <p className="text-center text-[10.5px] text-slate-400">
            App Version <strong className="text-slate-600">1.0.0</strong>
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-8 py-3.5 backdrop-blur-md">
          <div className="flex w-full max-w-lg items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-[#0e7a28] active:scale-95"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              <i className="fa-solid fa-bars text-base" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('/search')}
              className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-left text-sm text-slate-400 transition hover:border-[#138c30]/50 hover:bg-white focus:border-[#138c30] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#138c30]/15"
              aria-label="Global search"
            >
              <i
                className="fa-solid fa-magnifying-glass text-xs text-slate-400"
                aria-hidden="true"
              />
              <span className="truncate">Search products, customers, bills...</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Badge
              tone={isOnline ? 'green' : 'amber'}
              icon={isOnline ? 'fa-solid fa-wifi' : 'fa-solid fa-plane'}
            >
              {isOnline ? 'Online' : 'Offline'}
            </Badge>

            <button
              type="button"
              onClick={() => onNavigate?.('/notifications')}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
              aria-label="Notifications"
            >
              <i className="fa-regular fa-bell text-base" aria-hidden="true" />
              {alertCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('/settings')}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-left transition hover:border-[#b9e4c2] hover:bg-[#f2faf3]"
              aria-label="Store Settings & Profile"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0e7a28] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-slate-900">
                  {store?.ownerName}
                </p>
                <p className="text-[10.5px] text-slate-500">{store?.city || 'Owner'}</p>
              </div>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6 xl:p-8">{children}</main>
      </div>
    </div>
  )
}
