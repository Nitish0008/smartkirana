import { useEffect, useState } from 'react'
import storeHero from '../../assets/store-hero.png'
import { getTimeGreeting } from '../../data/dashboardMockData'
import { usePWAInstall } from '../../hooks/usePWAInstall'

const DRAWER_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fa-solid fa-house',
    route: '/dashboard',
    tileClass: 'bg-[#e6f6ea] text-[#0b7a2a]',
  },
  {
    id: 'new-bill',
    label: 'Create New Bill',
    icon: 'fa-solid fa-file-circle-plus',
    route: '/new-bill',
    tileClass: 'bg-[#e6f6ea] text-[#0e7a28]',
  },
  {
    id: 'bills',
    label: 'Recent Bills',
    icon: 'fa-solid fa-receipt',
    route: '/bills',
    tileClass: 'bg-[#e6f2ff] text-[#2563eb]',
  },
  {
    id: 'stock',
    label: 'Items & Stock',
    icon: 'fa-solid fa-cubes',
    route: '/stock',
    tileClass: 'bg-[#fff4e2] text-[#ea7a12]',
  },
  {
    id: 'customers',
    label: 'Customers & Due',
    icon: 'fa-solid fa-users',
    route: '/customers',
    tileClass: 'bg-[#f1ecff] text-[#7c3aed]',
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    icon: 'fa-solid fa-truck',
    route: '/suppliers',
    tileClass: 'bg-[#fdecf2] text-[#e11d60]',
  },
  {
    id: 'purchases',
    label: 'Purchases',
    icon: 'fa-solid fa-cart-shopping',
    route: '/purchases',
    tileClass: 'bg-[#e8f4ff] text-[#1d7dfa]',
  },
  {
    id: 'expenses',
    label: 'Expenses',
    icon: 'fa-solid fa-wallet',
    route: '/expenses',
    tileClass: 'bg-[#fff5e2] text-[#d97706]',
  },
  {
    id: 'reports',
    label: 'Profit & Reports',
    icon: 'fa-solid fa-chart-column',
    route: '/reports',
    tileClass: 'bg-[#f2edff] text-[#7c3aed]',
  },
  {
    id: 'settings',
    label: 'Store Settings',
    icon: 'fa-solid fa-gear',
    route: '/settings',
    tileClass: 'bg-[#fdecee] text-[#dc2626]',
  },
]

export function MobileShellLayout({
  store,
  activeNav = 'dashboard',
  showGreeting = true,
  showBack = false,
  onBack,
  onNavigate,
  onLogout,
  onNavNotice,
  onQuickBill,
  onOpenStoreModal,
  children,
}) {
  const { canInstall, promptInstall } = usePWAInstall()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    if (!drawerOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  const initials = (store?.ownerName || 'AP')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const greeting = getTimeGreeting()

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#edf5f0]">
      {/* Fixed Top Emerald Bar (with Search, Bell, Owner Initials) */}
      <header className="safe-top fixed inset-x-0 top-0 z-30 overflow-hidden bg-gradient-to-r from-[#065221] via-[#096d29] to-[#0f7d32] text-white shadow-[0_2px_12px_rgba(6,82,33,0.18)]">
        <svg
          viewBox="0 0 390 76"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M165,0 C225,30 300,6 390,46 L390,0 Z"
            fill="rgba(255,255,255,0.07)"
          />
          <path
            d="M210,76 C275,32 332,58 390,18 L390,76 Z"
            fill="rgba(134,239,172,0.10)"
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2 px-4 pb-3 pt-1">
          <div className="flex min-w-0 items-center gap-2.5">
            {showBack ? (
              <button
                type="button"
                onClick={() => onBack?.()}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white transition active:bg-white/15"
                aria-label="Go back"
              >
                <i className="fa-solid fa-arrow-left text-lg" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white transition active:bg-white/15"
                aria-label="Open menu"
              >
                <i className="fa-solid fa-bars text-xl" aria-hidden="true" />
              </button>
            )}

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0b7a2a] shadow-sm">
              <i className="fa-solid fa-store text-lg" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-[17px] font-extrabold leading-tight tracking-tight">
                Smart Store
              </p>
              <p className="truncate text-[10.5px] font-medium text-emerald-100/95">
                Store Management System
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate?.('/search')}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition active:bg-white/15"
              aria-label="Search store"
            >
              <i className="fa-solid fa-magnifying-glass text-[16px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('/notifications')}
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white transition active:bg-white/15"
              aria-label="Notifications"
            >
              <i className="fa-regular fa-bell text-[18px]" aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#ef4444] ring-2 ring-[#0b742b]" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[12px] font-extrabold text-[#0b6f24] shadow-sm active:scale-95"
              aria-label="Open menu drawer"
            >
              {initials}
            </button>
          </div>
        </div>
      </header>

      {/* Offset spacer matching fixed top header */}
      <div className="pt-[calc(max(1rem,env(safe-area-inset-top))+56px)]">
        {/* Seamless Emerald Greeting Hero Strip (matching Image 2!) */}
        {showGreeting && (
          <section className="relative overflow-hidden bg-gradient-to-br from-[#065723] via-[#0c7a2e] to-[#209941] px-4 pb-10 pt-3 text-white">
            {/* Layered organic wave textures */}
            <svg
              viewBox="0 0 390 140"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                d="M0,92 C95,52 210,122 390,62 L390,140 L0,140 Z"
                fill="#1f9940"
                fillOpacity="0.45"
              />
              <path
                d="M0,118 C110,92 240,136 390,104 L390,140 L0,140 Z"
                fill="#edf5f0"
              />
            </svg>

            {/* Transparent Floating Storefront Art */}
            <div
              className="pointer-events-none absolute bottom-3 right-1.5 h-[116px] w-[158px] select-none sm:h-[126px] sm:w-[174px]"
              aria-hidden="true"
            >
              <img
                src={storeHero}
                alt=""
                className="h-full w-full object-contain object-bottom drop-shadow-[0_10px_16px_rgba(3,48,18,0.28)]"
                draggable="false"
              />
            </div>

            {/* Greeting + Owner Name + White Store Pill */}
            <div className="relative z-10 max-w-[58%]">
              <p className="flex items-center gap-1.5 text-[14px] font-medium text-emerald-50/95">
                <span>{greeting}</span>
                <span aria-hidden="true">👋</span>
              </p>
              <h1 className="mt-0.5 truncate text-[22px] font-extrabold leading-tight tracking-tight text-white">
                {store?.ownerName || 'Store Owner'}
              </h1>

              <button
                type="button"
                onClick={() => onOpenStoreModal?.()}
                className="mt-2.5 inline-flex max-w-full cursor-pointer items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-slate-900 shadow-md active:scale-[0.98]"
              >
                <i className="fa-solid fa-store text-xs text-[#0b7a2a]" aria-hidden="true" />
                <span className="truncate">{store?.storeName || 'My Store'}</span>
                <i
                  className="fa-solid fa-chevron-down text-[10px] text-slate-500"
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Main Content (no z-index trap so modals sit above fixed header/footer!) */}
      <main
        className={`relative min-w-0 flex-1 px-3 pb-24 ${
          showGreeting ? '-mt-5' : 'pt-4'
        }`}
      >
        {children}
      </main>

      {/* Rounded Floating Fixed Bottom Footer Bar (matching Image 2!) */}
      <nav className="safe-bottom-bar fixed inset-x-0 bottom-0 z-30 rounded-t-[24px] border-t border-slate-200/70 bg-white px-2 pt-2 shadow-[0_-8px_28px_rgba(15,23,42,0.08)]">
        <div className="grid grid-cols-5 items-end pb-1.5">
          {/* Home */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate?.('/dashboard')}
              className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 transition ${
                activeNav === 'dashboard'
                  ? 'bg-[#e3f5e7] text-[#0b7a2a]'
                  : 'text-slate-500 active:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-house text-[17px]" aria-hidden="true" />
              <span className="text-[10px] font-bold">Home</span>
            </button>
          </div>

          {/* Bills */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate?.('/bills')}
              className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 transition ${
                activeNav === 'bills'
                  ? 'bg-[#e3f5e7] text-[#0b7a2a]'
                  : 'text-slate-500 active:text-slate-800'
              }`}
            >
              <i className="fa-regular fa-file-lines text-[18px]" aria-hidden="true" />
              <span className="text-[10px] font-semibold">Bills</span>
            </button>
          </div>

          {/* Center Elevated New Bill FAB */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => onQuickBill?.()}
              className="-mt-7 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#0e8f35] to-[#066924] text-white shadow-[0_8px_22px_rgba(10,122,40,0.38)] ring-[5px] ring-white transition active:scale-95"
              aria-label="New Bill"
            >
              <i className="fa-solid fa-plus text-2xl" aria-hidden="true" />
            </button>
            <span className="mt-0.5 text-[10px] font-extrabold text-[#0b7a2a]">
              New Bill
            </span>
          </div>

          {/* Stock */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate?.('/stock', { tab: 'list' })}
              className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 transition ${
                activeNav === 'stock'
                  ? 'bg-[#e3f5e7] text-[#0b7a2a]'
                  : 'text-slate-500 active:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-cube text-[18px]" aria-hidden="true" />
              <span className="text-[10px] font-semibold">Stock</span>
            </button>
          </div>

          {/* More */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 text-slate-500 active:text-slate-800"
            >
              <i className="fa-solid fa-table-cells-large text-[18px]" aria-hidden="true" />
              <span className="text-[10px] font-semibold">More</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Smooth Slide-Over Drawer matching Image 1! */}
      <div
        className={`fixed inset-0 z-[70] flex transition-opacity duration-300 ease-out ${
          drawerOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!drawerOpen}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        />

        {/* Sliding Drawer Panel */}
        <aside
          className={`relative z-10 flex h-full w-[82%] max-w-[320px] flex-col overflow-hidden rounded-r-[28px] bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Emerald Hero Header with Store ID Pill + Storefront Art */}
          <div className="safe-top relative shrink-0 overflow-hidden bg-gradient-to-br from-[#065221] via-[#0c7a2e] to-[#209941] px-4 pb-11 text-white">
            <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#6ee78e]/20 blur-2xl" />

            <div className="relative z-10 flex items-start justify-between gap-2 pt-1">
              <div className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0b7a2a] shadow-sm">
                  <i className="fa-solid fa-store text-lg" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-extrabold leading-tight">
                    Smart Store
                  </p>
                  <p className="truncate text-[10.5px] font-medium text-emerald-100/95">
                    Store Management System
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-sm active:bg-white/25"
                aria-label="Close menu"
              >
                <i className="fa-solid fa-xmark text-base" aria-hidden="true" />
              </button>
            </div>

            <div className="relative z-10 mt-3 flex items-end justify-between">
              <span className="inline-flex items-center rounded-full border border-white/30 bg-white/12 px-3 py-1 font-mono text-[11px] font-semibold tracking-wide text-emerald-50">
                {store?.storeId || 'STR-STORE'}
              </span>
            </div>

            {/* Transparent Floating Storefront Illustration */}
            <div
              className="pointer-events-none absolute bottom-2 right-2 h-[74px] w-[102px] select-none"
              aria-hidden="true"
            >
              <img
                src={storeHero}
                alt=""
                className="h-full w-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(3,48,18,0.28)]"
                draggable="false"
              />
            </div>

            <svg
              viewBox="0 0 320 26"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 -bottom-px h-[24px] w-full"
              aria-hidden="true"
            >
              <path d="M0,22 Q160,-2 320,22 L320,26 L0,26 Z" fill="#f7faf8" />
            </svg>
          </div>

          {/* Floating Store & Owner Card overlapping wave */}
          <div className="relative z-20 -mt-7 shrink-0 px-3.5">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false)
                onNavigate?.('/settings')
              }}
              className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-[0_6px_20px_rgba(15,45,25,0.08)]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf7ed] text-[#0b7a2a]">
                <i className="fa-solid fa-store text-lg" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-extrabold text-slate-900">
                  {store?.storeName || 'My Store'}
                </p>
                <p className="truncate text-[11.5px] font-bold text-[#0e7a28]">
                  Owner: {store?.ownerName || 'Store Owner'}
                </p>
                <p className="truncate text-[10.5px] text-slate-500">
                  {store?.businessType || 'Retail Store'}
                </p>
              </div>
              <i
                className="fa-solid fa-chevron-right text-xs text-slate-400"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Scrollable Compact Pill Nav Rows */}
          <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain bg-[#f7faf8] px-3 py-2.5">
            {DRAWER_ITEMS.map((item) => {
              const isActive = item.id === activeNav
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false)
                    if (item.route) {
                      onNavigate?.(item.route)
                    } else {
                      onNavNotice?.(item.label)
                    }
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-2 py-1.5 text-left transition active:scale-[0.99] ${
                    isActive
                      ? 'border-[#b9e4c2] bg-[#dcf3e0]'
                      : 'border-slate-200/50 bg-white hover:border-slate-200'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isActive ? 'bg-[#0b7a2a] text-white' : item.tileClass
                    }`}
                  >
                    <i className={`${item.icon} text-[11px]`} aria-hidden="true" />
                  </div>
                  <span
                    className={`flex-1 truncate text-[12px] leading-tight ${
                      isActive
                        ? 'font-bold text-[#07581d]'
                        : 'font-semibold text-slate-700'
                    }`}
                  >
                    {item.label}
                  </span>
                  <i
                    className={`fa-solid fa-chevron-right mr-0.5 text-[9px] ${
                      isActive ? 'text-[#0b7a2a]' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </nav>

          {/* Drawer Footer: Sign Out + App Version */}
          <div className="safe-bottom shrink-0 space-y-2.5 border-t border-slate-100 bg-white px-4 pt-3">
            {canInstall && (
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  promptInstall()
                }}
                className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#e6f6ea] text-xs font-bold text-[#0e7a28]"
              >
                <i className="fa-solid fa-download" aria-hidden="true" />
                Install Mobile App
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false)
                onLogout?.()
              }}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-[#fdf1f1] text-[13.5px] font-bold text-[#b91c1c] transition active:bg-rose-100"
            >
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              Sign Out
            </button>

            <p className="text-center text-[11px] font-medium text-slate-400">
              App Version <strong className="text-slate-600">1.0.0</strong>
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
