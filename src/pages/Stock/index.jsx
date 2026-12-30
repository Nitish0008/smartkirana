import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { AddItemForm } from './components/AddItemForm'
import { StockEntryTab } from './components/StockEntryTab'
import {
  AddItemHeroArt,
  InventoryHeroArt,
  StockEntryHeroArt,
} from './components/StockHeroArt'
import { StockListTab } from './components/StockListTab'
import {
  applyStockMovement,
  deleteStoreProduct,
  getStockMovements,
  getStoreProducts,
  saveStoreProduct,
} from './stock.service'

const TABS = [
  { id: 'list', label: 'Inventory', icon: 'fa-solid fa-cube' },
  { id: 'add', label: 'Add Item', icon: 'fa-solid fa-plus' },
  { id: 'entry', label: 'Stock Entry', icon: 'fa-solid fa-truck-ramp-box' },
]

export default function StockPage({ initialTab = 'list', onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const storeId = session?.storeId

  const [tab, setTab] = useState(initialTab)
  const [products, setProducts] = useState(() => getStoreProducts(storeId))
  const [movements, setMovements] = useState(() => getStockMovements(storeId))
  const [editingItem, setEditingItem] = useState(null)
  const [selectedForEntry, setSelectedForEntry] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    setTab(initialTab || 'list')
  }, [initialTab])

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  const handleSaveItem = (formData, editingId) => {
    const nextProducts = saveStoreProduct(storeId, formData, editingId)
    setProducts(nextProducts)
    setMovements(getStockMovements(storeId))
    setEditingItem(null)
    setTab('list')
    showToast(
      editingId
        ? `Updated "${formData.name.trim()}"`
        : `Added "${formData.name.trim()}" to inventory`
    )
  }

  const handleDeleteItem = (item) => {
    const next = deleteStoreProduct(storeId, item.id)
    setProducts(next)
    showToast(`Deleted "${item.name}"`)
  }

  const handleStockMovement = (payload) => {
    const result = applyStockMovement(storeId, payload)
    setProducts(result.products)
    setMovements(result.movements)
    showToast(
      `Stock updated: ${result.movement.productName} → ${result.movement.newStock}`
    )
  }

  const handleQuickStockIn = (productId) => {
    setSelectedForEntry(productId)
    setTab('entry')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEditItem = (item) => {
    setEditingItem(item)
    setTab('add')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const switchTab = (nextTab) => {
    if (nextTab !== 'add') setEditingItem(null)
    setTab(nextTab)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const tabSwitcher = (
    <div className="grid grid-cols-3 gap-1 rounded-full border border-slate-100 bg-white p-1 shadow-[0_6px_20px_rgba(15,45,25,0.08)]">
      {TABS.map((item) => {
        const isActive = tab === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => switchTab(item.id)}
            className={cn(
              'flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-[12px] font-bold transition sm:text-[13px]',
              isActive
                ? 'bg-[#0b7a2a] text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-50'
            )}
          >
            <i className={`${item.icon} text-xs`} aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </button>
        )
      })}
    </div>
  )

  const content = (
    <div className="space-y-3 sm:space-y-4">
      {tab === 'list' && (
        <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-10 pt-4 text-white lg:px-6 lg:pb-8 lg:pt-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="max-w-[58%]">
                <h1 className="text-[24px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                  Inventory
                </h1>
                <p className="mt-1 text-[12.5px] leading-snug text-emerald-50/95 lg:text-sm">
                  Manage your products, stock levels and item details
                </p>
              </div>
              <InventoryHeroArt />
            </div>

            <svg
              viewBox="0 0 390 28"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 -bottom-px h-[24px] w-full lg:hidden"
              aria-hidden="true"
            >
              <path d="M0,26 Q195,-4 390,26 L390,28 L0,28 Z" fill="#edf5f0" />
            </svg>
          </div>

          <div className="relative z-20 -mt-7 px-3 lg:mt-4 lg:px-0">
            {tabSwitcher}
          </div>
        </div>
      )}

      {tab === 'add' && (
        <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#065d24] via-[#0c7a2e] to-[#1d943f] px-4 pb-10 pt-4 text-white lg:px-6 lg:pb-8 lg:pt-6">
            <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-[#6ee78e]/20 blur-2xl" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="max-w-[60%]">
                <h1 className="text-[24px] font-extrabold leading-tight tracking-tight lg:text-3xl">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h1>
                <p className="mt-1 text-[12.5px] leading-snug text-emerald-50/95 lg:text-sm">
                  Add product details, pricing and stock to your store
                </p>
              </div>
              <AddItemHeroArt />
            </div>

            <svg
              viewBox="0 0 390 28"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 -bottom-px h-[24px] w-full lg:hidden"
              aria-hidden="true"
            >
              <path d="M0,26 Q195,-4 390,26 L390,28 L0,28 Z" fill="#edf5f0" />
            </svg>
          </div>

          <div className="relative z-20 -mt-6 px-3 lg:mt-4 lg:px-0">
            <AddItemForm
              editingItem={editingItem}
              defaultMinStock={session?.lowStockThreshold ?? 5}
              onSave={handleSaveItem}
              onCancel={() => switchTab('list')}
              onScanNotice={() => showToast('Camera barcode scanner coming in v2!')}
            />
          </div>
        </div>
      )}

      {tab === 'entry' && (
        <div className="space-y-3">
          {tabSwitcher}

          <div className="flex items-center justify-between gap-2 rounded-3xl bg-gradient-to-r from-[#f0faf3] via-[#e6f6ea] to-[#d9f0df] px-4 py-3">
            <div className="max-w-[62%]">
              <h1 className="text-[22px] font-extrabold leading-tight tracking-tight text-slate-900">
                Stock Entry
              </h1>
              <p className="mt-1 text-[11.5px] leading-snug text-slate-600 sm:text-xs">
                Update inventory from purchases, sales, damage or physical stock count.
              </p>
            </div>
            <StockEntryHeroArt />
          </div>

          <StockEntryTab
            products={products}
            movements={movements}
            preselectedProductId={selectedForEntry}
            onSubmitMovement={handleStockMovement}
          />
        </div>
      )}

      {tab === 'list' && (
        <StockListTab
          products={products}
          onQuickStockIn={handleQuickStockIn}
          onEditItem={handleEditItem}
          onDeleteItem={handleDeleteItem}
          onAddNew={() => switchTab('add')}
          onScanNotice={() => showToast('Camera barcode scanner coming in v2!')}
        />
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-40 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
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
        activeNav="stock"
        onNavigate={onNavigate}
        onLogout={onLogout}
        onNavNotice={(label) => showToast(`${label} module is coming next!`)}
      >
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
      activeNav="stock"
      showGreeting={false}
      showBack={tab === 'add'}
      onBack={() => switchTab('list')}
      onNavigate={onNavigate}
      onLogout={onLogout}
      onNavNotice={(label) => showToast(`${label} module is coming next!`)}
      onQuickBill={() => onNavigate?.('/new-bill')}
    >
      {content}
    </MobileShellLayout>
  )
}
