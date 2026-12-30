import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { InventoryStatusCard } from '../../components/charts/InventoryStatusCard'
import { SalesTrendChart } from '../../components/charts/SalesTrendChart'
import { getTimeGreeting } from '../../data/dashboardMockData'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { HeroKpiCards } from './components/HeroKpiCards'
import { MiniKpiRow } from './components/MiniKpiRow'
import { PaymentCollectionCard } from './components/PaymentCollectionCard'
import { QuickActions } from './components/QuickActions'
import { UpiQuickModal } from './components/UpiQuickModal'
import { getDashboardSummary } from './dashboard.service'

export default function DashboardPage({ onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const {
    overview: TODAY_OVERVIEW,
    inventory: INVENTORY_DONUT,
    paymentCollection: PAYMENT_COLLECTION,
  } = getDashboardSummary()

  const [toast, setToast] = useState('')
  const [qrOpen, setQrOpen] = useState(false)
  const [storeInfoOpen, setStoreInfoOpen] = useState(false)

  useBodyScrollLock(storeInfoOpen)

  const alertCount = INVENTORY_DONUT.lowStock + INVENTORY_DONUT.outOfStock

  const showNotice = (label) => {
    setToast(`${label} module is next — tell me which screen to build!`)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  const handleQuickAction = (actionId) => {
    if (actionId === 'new-bill') {
      onNavigate?.('/new-bill')
      return
    }
    if (actionId === 'upi-qr') {
      setQrOpen(true)
      return
    }
    if (actionId === 'add-product') {
      onNavigate?.('/stock', { tab: 'add' })
      return
    }
    if (actionId === 'stock-in') {
      onNavigate?.('/stock', { tab: 'entry' })
      return
    }
    if (actionId === 'customers') {
      onNavigate?.('/customers')
      return
    }
    if (actionId === 'reports') {
      onNavigate?.('/reports')
      return
    }
    showNotice('Module')
  }

  const content = (
    <div className="space-y-3 sm:space-y-4">
      {isDesktopWeb && (
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              {getTimeGreeting()} 👋
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {session?.ownerName}{' '}
              <span className="text-base font-semibold text-[#0e7a28]">
                · {session?.storeName}
              </span>
            </h1>
          </div>
          <span className="rounded-full border border-[#dceee0] bg-[#eef7ef] px-3.5 py-1.5 text-xs font-bold text-[#0e7a28]">
            {session?.businessType || 'General Retail Store'}
          </span>
        </div>
      )}

      <HeroKpiCards overview={TODAY_OVERVIEW} />
      <MiniKpiRow overview={TODAY_OVERVIEW} />
      <QuickActions
        onAction={handleQuickAction}
        onViewAll={() => showNotice('All Store Modules')}
      />
      <SalesTrendChart />

      <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-3.5">
        <InventoryStatusCard inventory={INVENTORY_DONUT} />
        <PaymentCollectionCard collection={PAYMENT_COLLECTION} />
      </div>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-40 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
          <i className="fa-solid fa-circle-info mr-1.5 text-emerald-400" aria-hidden="true" />
          {toast}
        </div>
      )}

      <UpiQuickModal open={qrOpen} onClose={() => setQrOpen(false)} store={session} />

      {storeInfoOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/55 backdrop-blur-[2px] overscroll-contain sm:items-center sm:p-4"
          onClick={() => setStoreInfoOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-sm rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Active Store Details
              </h3>
              <button
                type="button"
                onClick={() => setStoreInfoOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-slate-100 text-slate-600"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-[#dceee0] bg-[#f3faf4] p-4 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Store Name</span>
                <span className="font-bold text-slate-900">{session?.storeName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Owner Name</span>
                <span className="font-bold text-[#0e7a28]">{session?.ownerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Store Type</span>
                <span className="font-semibold text-slate-800">{session?.businessType}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Store ID</span>
                <span className="font-mono font-bold text-slate-800">{session?.storeId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">UPI ID</span>
                <span className="font-mono font-semibold text-slate-800">
                  {session?.upiId || 'Not set'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStoreInfoOpen(false)
                onLogout()
              }}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              Sign Out / Switch Store
            </button>
          </div>
        </div>
      )}
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout
        store={session}
        activeNav="dashboard"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onNavNotice={showNotice}
        alertCount={alertCount}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="dashboard"
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={showNotice}
      onQuickBill={() => onNavigate?.('/new-bill')}
      onOpenStoreModal={() => setStoreInfoOpen(true)}
    >
      {content}
    </MobileShellLayout>
  )
}
