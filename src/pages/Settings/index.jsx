import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useAuth } from '../../auth/AuthContext'
import { getStoreRecord } from '../../auth/auth.service'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { usePWAInstall } from '../../hooks/usePWAInstall'
import { MobileShellLayout } from '../../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../../layouts/web/WebShellLayout'
import { cn } from '../../utils/cn'
import { processMerchantQrFile } from '../../utils/qrImage'
import { getStoreCustomers } from '../Customers/customers.service'
import { getStorePurchases } from '../Purchases/purchases.service'
import { getStoreBills } from '../RecentBills/bills.service'
import { getStoreExpenses } from '../Reports/reports.service'
import { getStoreProducts } from '../Stock/stock.service'
import { getStoreSuppliers } from '../Suppliers/suppliers.service'

const TABS = [
  { id: 'profile', label: 'Store Profile', icon: 'fa-solid fa-store' },
  { id: 'upi', label: 'UPI & Billing', icon: 'fa-solid fa-qrcode' },
  { id: 'security', label: 'Security & App', icon: 'fa-solid fa-shield-halved' },
]

const BUSINESS_TYPES = [
  'Kirana / Grocery Store',
  'Supermarket / Mini Mart',
  'Medical / Pharmacy',
  'Clothing / Boutique',
  'Electronics / Mobile Shop',
  'Hardware / Tools Store',
  'Stationery / Book Shop',
  'Bakery / Cafe / Sweets',
  'Footwear Store',
  'Cosmetics / Beauty Shop',
  'Furniture / Home Decor',
  'General Retail Store',
  'Other Business',
]

function buildFormState(record = {}) {
  return {
    storeName: record.storeName || '',
    ownerName: record.ownerName || '',
    businessType: record.businessType || 'General Retail Store',
    mobile: record.mobile || '',
    email: record.email || '',
    address: record.address || '',
    city: record.city || '',
    state: record.state || '',
    pinCode: record.pinCode || '',
    upiId: record.upiId || '',
    upiPayeeName: record.upiPayeeName || record.storeName || '',
    upiQrImage: record.upiQrImage || '',
    qrDisplayMode: record.qrDisplayMode || 'AUTO',
    whatsappNumber: record.whatsappNumber || record.mobile || '',
    billPrefix: record.billPrefix || 'INV',
    lowStockThreshold: String(record.lowStockThreshold ?? 5),
    gstNumber: record.gstNumber || '',
  }
}

function ProfileField({ icon, label, value, mono = false, className = '' }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/75 px-3.5 py-2.5',
        className
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#0e7a28] shadow-xs">
        <i className={`${icon} text-xs`} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p
          className={cn(
            'mt-0.5 break-words text-[13.5px] font-bold text-slate-900',
            mono && 'font-mono text-[13px]',
            !value && 'font-medium italic text-slate-400'
          )}
        >
          {value || 'Not added'}
        </p>
      </div>
    </div>
  )
}

export default function SettingsPage({ onNavigate, onLogout }) {
  const { session, updateProfile, updatePassword } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()
  const { canInstall, isStandalone, isOnline, promptInstall } = usePWAInstall()
  const storeId = session?.storeId

  const fullRecord = getStoreRecord(storeId) || session || {}
  const [tab, setTab] = useState('profile')
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isEditingUpi, setIsEditingUpi] = useState(false)
  const [form, setForm] = useState(() => buildFormState(fullRecord))

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [pwdError, setPwdError] = useState('')
  const [qrPreview, setQrPreview] = useState('')
  const [uploadingQr, setUploadingQr] = useState(false)
  const [qrUploadError, setQrUploadError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__smartStoreToast)
    window.__smartStoreToast = window.setTimeout(() => setToast(''), 2800)
  }

  // Live QR preview for configured UPI ID
  useEffect(() => {
    const upi = form.upiId.trim()
    if (!upi || !/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(upi)) {
      setQrPreview('')
      return
    }
    const payee = form.upiPayeeName.trim() || form.storeName.trim() || 'Smart Store'
    const uri = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(payee)}&cu=INR`
    let active = true
    QRCode.toDataURL(uri, {
      width: 200,
      margin: 2,
      color: { dark: '#0b4f1d', light: '#ffffff' },
    })
      .then((url) => active && setQrPreview(url))
      .catch(() => active && setQrPreview(''))
    return () => {
      active = false
    }
  }, [form.upiId, form.upiPayeeName, form.storeName])

  const initials = (form.ownerName || 'O')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const startEditProfile = () => {
    setForm(buildFormState(getStoreRecord(storeId) || session || {}))
    setIsEditingProfile(true)
  }

  const cancelEditProfile = () => {
    setForm(buildFormState(getStoreRecord(storeId) || session || {}))
    setIsEditingProfile(false)
  }

  const startEditUpi = () => {
    setForm(buildFormState(getStoreRecord(storeId) || session || {}))
    setIsEditingUpi(true)
  }

  const cancelEditUpi = () => {
    setForm(buildFormState(getStoreRecord(storeId) || session || {}))
    setIsEditingUpi(false)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!form.storeName.trim() || !form.ownerName.trim()) {
      showToast('Store Name and Owner Name are required.')
      return
    }
    updateProfile(form)
    setIsEditingProfile(false)
    showToast('Store profile updated successfully!')
  }

  const handleQrFileChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingQr(true)
    setQrUploadError('')
    try {
      const dataUrl = await processMerchantQrFile(file)
      setForm((p) => ({
        ...p,
        upiQrImage: dataUrl,
        qrDisplayMode: p.upiId.trim() ? p.qrDisplayMode : 'UPLOADED',
      }))
      showToast('Merchant QR loaded! Click Save Changes to keep it.')
    } catch (err) {
      setQrUploadError(err.message)
    } finally {
      setUploadingQr(false)
    }
  }

  const handleRemoveQrImage = () => {
    setQrUploadError('')
    setForm((p) => ({
      ...p,
      upiQrImage: '',
      qrDisplayMode: 'AUTO',
    }))
  }

  const handleSaveUpi = (e) => {
    e.preventDefault()
    if (
      form.upiId.trim() &&
      !/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(form.upiId.trim())
    ) {
      showToast('Please enter a valid UPI ID (example: mystore@ybl)')
      return
    }
    updateProfile(form)
    setIsEditingUpi(false)
    showToast('UPI & Billing settings saved!')
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    setPwdError('')
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError('New passwords do not match.')
      return
    }
    try {
      updatePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      })
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      showToast('Password updated successfully!')
    } catch (err) {
      setPwdError(err.message)
    }
  }

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      store: { ...session },
      products: getStoreProducts(storeId),
      bills: getStoreBills(storeId),
      customers: getStoreCustomers(storeId),
      suppliers: getStoreSuppliers(storeId),
      purchases: getStorePurchases(storeId),
      expenses: getStoreExpenses(storeId),
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `smart-store-backup-${storeId || 'store'}-${new Date()
      .toISOString()
      .slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast('Full store backup downloaded!')
  }

  const content = (
    <div className="w-full max-w-full space-y-3.5 pb-6 sm:space-y-4">
      {/* Curved Emerald Profile Hero */}
      <div className="-mx-3 -mt-4 overflow-hidden lg:mx-0 lg:mt-0 lg:rounded-3xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#065221] via-[#0c7a2e] to-[#209941] px-4 pb-11 pt-4 text-white lg:px-6 lg:pb-8 lg:pt-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#6ee78e]/20 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white text-2xl font-extrabold text-[#0b6f24] shadow-lg ring-4 ring-white/20">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[21px] font-extrabold leading-tight lg:text-2xl">
                {session?.storeName || 'My Store'}
              </h1>
              <p className="truncate text-[13px] font-medium text-emerald-100">
                Owner: {session?.ownerName}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/12 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold">
                  {session?.storeId}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-semibold">
                  {session?.businessType}
                </span>
              </div>
            </div>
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

        {/* Floating 3-Tab Pill Switcher */}
        <div className="relative z-20 -mt-7 px-3 lg:mt-4 lg:px-0">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-slate-100 bg-white p-1 shadow-[0_6px_20px_rgba(15,45,25,0.08)]">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id)
                  setIsEditingProfile(false)
                  setIsEditingUpi(false)
                  setForm(buildFormState(getStoreRecord(storeId) || session || {}))
                }}
                className={cn(
                  'flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-1.5 text-[11px] font-bold transition sm:text-xs',
                  tab === t.id
                    ? 'bg-[#0b7a2a] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <i className={`${t.icon} text-[11px]`} aria-hidden="true" />
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB 1: STORE PROFILE */}
      {tab === 'profile' && (
        isEditingProfile ? (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-3.5 rounded-3xl border border-[#b9e2c3] bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">Edit Store Profile</h2>
                <span className="rounded-full bg-[#e6f6ea] px-2 py-0.5 text-[10px] font-bold text-[#0e7a28]">
                  Editing
                </span>
              </div>
              <button
                type="button"
                onClick={cancelEditProfile}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:bg-slate-100"
              >
                <i className="fa-solid fa-xmark text-[10px]" aria-hidden="true" />
                Cancel
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Store Name *</label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm font-semibold focus:border-[#0e7a28] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Owner Full Name *</label>
                <input
                  type="text"
                  value={form.ownerName}
                  onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm font-semibold focus:border-[#0e7a28] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Store / Business Type</label>
              <select
                value={form.businessType}
                onChange={(e) => setForm((p) => ({ ...p, businessType: e.target.value }))}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium focus:border-[#0e7a28] focus:outline-none"
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Email (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Store Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Shop no., street, landmark"
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="City"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                placeholder="State"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
              />
              <input
                type="tel"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                }
                placeholder="PIN Code"
                className="col-span-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none sm:col-span-1"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={cancelEditProfile}
                className="h-12 flex-1 cursor-pointer rounded-full border border-slate-200 bg-slate-50 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-12 flex-[1.6] cursor-pointer rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-sm font-extrabold text-white shadow-sm"
              >
                <i className="fa-solid fa-check mr-1.5" aria-hidden="true" />
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3.5 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">Store &amp; Owner Profile</h2>
              <button
                type="button"
                onClick={startEditProfile}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b9e2c3] bg-[#eaf7ed] px-3.5 py-1.5 text-xs font-extrabold text-[#0b7a2a] transition hover:bg-[#dcf3e0]"
              >
                <i className="fa-solid fa-pen-to-square text-[11px]" aria-hidden="true" />
                Edit Profile
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <ProfileField icon="fa-solid fa-store" label="Store Name" value={fullRecord.storeName} />
              <ProfileField icon="fa-solid fa-user-tie" label="Owner Full Name" value={fullRecord.ownerName} />
              <ProfileField
                icon="fa-solid fa-briefcase"
                label="Business Type"
                value={fullRecord.businessType}
                className="sm:col-span-2"
              />
              <ProfileField
                icon="fa-solid fa-phone"
                label="Mobile Number"
                value={fullRecord.mobile ? `+91 ${fullRecord.mobile}` : ''}
                mono
              />
              <ProfileField icon="fa-solid fa-envelope" label="Email" value={fullRecord.email} />
              <ProfileField
                icon="fa-solid fa-location-dot"
                label="Store Address"
                value={[fullRecord.address, fullRecord.city, fullRecord.state, fullRecord.pinCode]
                  .filter(Boolean)
                  .join(', ')}
                className="sm:col-span-2"
              />
            </div>
          </div>
        )
      )}

      {/* TAB 2: UPI QR & BILLING SETTINGS */}
      {tab === 'upi' && (
        <div className="grid gap-4 lg:grid-cols-12">
          {isEditingUpi ? (
            <form
              onSubmit={handleSaveUpi}
              className="space-y-3.5 rounded-3xl border border-[#b9e2c3] bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5 lg:col-span-7"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Edit UPI &amp; Billing
                  </h2>
                  <span className="rounded-full bg-[#e6f6ea] px-2 py-0.5 text-[10px] font-bold text-[#0e7a28]">
                    Editing
                  </span>
                </div>
                <button
                  type="button"
                  onClick={cancelEditUpi}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition hover:bg-slate-100"
                >
                  <i className="fa-solid fa-xmark text-[10px]" aria-hidden="true" />
                  Cancel
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Store UPI ID (VPA)</label>
                <input
                  type="text"
                  value={form.upiId}
                  onChange={(e) => setForm((p) => ({ ...p, upiId: e.target.value.replace(/\s/g, '') }))}
                  placeholder="e.g., mystore@ybl"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">UPI Payee / Display Name</label>
                <input
                  type="text"
                  value={form.upiPayeeName}
                  onChange={(e) => setForm((p) => ({ ...p, upiPayeeName: e.target.value }))}
                  placeholder="Name shown in GPay / PhonePe"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
                />
              </div>

              {/* Upload Merchant QR Image (Optional) */}
              <div className="space-y-2 rounded-2xl border border-[#d6ecd9] bg-[#f4fbf5] p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      Merchant QR Image (Optional)
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                      Upload your PhonePe, GPay, Paytm or bank merchant QR photo.
                    </p>
                  </div>
                  {form.upiQrImage && (
                    <button
                      type="button"
                      onClick={handleRemoveQrImage}
                      className="shrink-0 cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10.5px] font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <i className="fa-solid fa-trash-can mr-1" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#cbe8d1] bg-white p-1">
                    {form.upiQrImage ? (
                      <img
                        src={form.upiQrImage}
                        alt="Uploaded merchant QR thumbnail"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <i className="fa-solid fa-qrcode text-2xl text-slate-300" aria-hidden="true" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0b7a2a] px-3.5 py-2 text-[11.5px] font-bold text-white shadow-xs transition hover:bg-[#096422]">
                      <i
                        className={`fa-solid ${uploadingQr ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`}
                        aria-hidden="true"
                      />
                      {uploadingQr
                        ? 'Processing...'
                        : form.upiQrImage
                        ? 'Replace QR Image'
                        : 'Upload QR Image'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleQrFileChange}
                        disabled={uploadingQr}
                      />
                    </label>
                    <p className="text-[10.5px] text-slate-500">
                      PNG, JPG or WebP · Max 5 MB
                    </p>
                  </div>
                </div>

                {qrUploadError && (
                  <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700">
                    {qrUploadError}
                  </p>
                )}

                {form.upiId.trim() && form.upiQrImage && (
                  <div className="pt-1">
                    <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wide text-slate-500">
                      Default QR shown to customers
                    </p>
                    <div className="grid grid-cols-2 gap-1 rounded-full border border-[#cbe8d1] bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, qrDisplayMode: 'AUTO' }))}
                        className={cn(
                          'cursor-pointer rounded-full py-1.5 text-[11px] font-bold transition',
                          form.qrDisplayMode !== 'UPLOADED'
                            ? 'bg-[#0b7a2a] text-white'
                            : 'text-slate-600'
                        )}
                      >
                        Auto Exact-Amount QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, qrDisplayMode: 'UPLOADED' }))}
                        className={cn(
                          'cursor-pointer rounded-full py-1.5 text-[11px] font-bold transition',
                          form.qrDisplayMode === 'UPLOADED'
                            ? 'bg-[#0b7a2a] text-white'
                            : 'text-slate-600'
                        )}
                      >
                        Uploaded Merchant QR
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Receipt Prefix</label>
                  <input
                    type="text"
                    maxLength={8}
                    value={form.billPrefix}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        billPrefix: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''),
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 font-mono text-sm font-bold focus:border-[#0e7a28] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Low Stock Alert</label>
                  <input
                    type="number"
                    min={0}
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm((p) => ({ ...p, lowStockThreshold: e.target.value }))}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold focus:border-[#0e7a28] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">WhatsApp Number</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={form.whatsappNumber}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        whatsappNumber: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-[#0e7a28] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">GST Number (Optional)</label>
                  <input
                    type="text"
                    maxLength={15}
                    value={form.gstNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))
                    }
                    placeholder="15-char GSTIN"
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 font-mono text-sm focus:border-[#0e7a28] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={cancelEditUpi}
                  className="h-12 flex-1 cursor-pointer rounded-full border border-slate-200 bg-slate-50 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-12 flex-[1.6] cursor-pointer rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] text-sm font-extrabold text-white shadow-sm"
                >
                  <i className="fa-solid fa-check mr-1.5" aria-hidden="true" />
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3.5 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  UPI QR &amp; Billing Preferences
                </h2>
                <button
                  type="button"
                  onClick={startEditUpi}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b9e2c3] bg-[#eaf7ed] px-3.5 py-1.5 text-xs font-extrabold text-[#0b7a2a] transition hover:bg-[#dcf3e0]"
                >
                  <i className="fa-solid fa-pen-to-square text-[11px]" aria-hidden="true" />
                  Edit
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <ProfileField
                  icon="fa-solid fa-at"
                  label="Store UPI ID (VPA)"
                  value={fullRecord.upiId}
                  mono
                  className="sm:col-span-2"
                />
                <ProfileField
                  icon="fa-solid fa-signature"
                  label="UPI Payee Name"
                  value={fullRecord.upiPayeeName || fullRecord.storeName}
                  className="sm:col-span-2"
                />
                <ProfileField
                  icon="fa-solid fa-hashtag"
                  label="Receipt Prefix"
                  value={fullRecord.billPrefix || 'INV'}
                  mono
                />
                <ProfileField
                  icon="fa-solid fa-bell"
                  label="Low Stock Alert"
                  value={`${fullRecord.lowStockThreshold ?? 5} units`}
                />
                <ProfileField
                  icon="fa-brands fa-whatsapp"
                  label="WhatsApp Number"
                  value={fullRecord.whatsappNumber ? `+91 ${fullRecord.whatsappNumber}` : ''}
                  mono
                />
                <ProfileField
                  icon="fa-solid fa-file-invoice"
                  label="GST Number"
                  value={fullRecord.gstNumber}
                  mono
                />
                <ProfileField
                  icon="fa-solid fa-image"
                  label="Merchant QR Image"
                  value={fullRecord.upiQrImage ? 'Uploaded' : ''}
                />
                <ProfileField
                  icon="fa-solid fa-qrcode"
                  label="Active QR Mode"
                  value={
                    fullRecord.upiQrImage &&
                    (fullRecord.qrDisplayMode === 'UPLOADED' || !fullRecord.upiId)
                      ? 'Uploaded Merchant QR'
                      : fullRecord.upiId
                      ? 'Auto-Generated (Exact Amount)'
                      : ''
                  }
                />
              </div>
            </div>
          )}

          {/* Live QR Preview Card */}
          {(() => {
            const showUploaded =
              Boolean(form.upiQrImage) &&
              (form.qrDisplayMode === 'UPLOADED' || !qrPreview)
            const activePreviewUrl = showUploaded ? form.upiQrImage : qrPreview
            return (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-[#d6ecd9] bg-[#f4fbf5] p-5 text-center lg:col-span-5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#0b6f24]">
                  {showUploaded ? 'Uploaded Merchant QR' : 'Live Store QR Preview'}
                </p>
                <div className="mt-3 flex h-[204px] w-[204px] items-center justify-center rounded-2xl border-2 border-[#cbe8d1] bg-white p-2 shadow-xs">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt={showUploaded ? 'Uploaded Merchant QR' : 'Store UPI QR Preview'}
                      className="h-full w-full rounded-xl object-contain"
                    />
                  ) : (
                    <div className="text-slate-400">
                      <i className="fa-solid fa-qrcode text-5xl" aria-hidden="true" />
                      <p className="mt-2 px-2 text-[11px] font-medium">
                        {isEditingUpi
                          ? 'Enter valid UPI ID or upload QR image'
                          : 'Click Edit to add UPI ID or upload QR'}
                      </p>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-sm font-extrabold text-slate-900">
                  {form.upiPayeeName || form.storeName}
                </p>
                <p className="font-mono text-xs text-slate-600">
                  {form.upiId || (form.upiQrImage ? 'Merchant QR uploaded' : 'Not configured')}
                </p>
                {showUploaded && form.upiId && (
                  <span className="mt-2 inline-flex rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#0b6f24] shadow-xs">
                    Auto exact-amount QR also available on bills
                  </span>
                )}
              </div>
            )
          })()}
        </div>
      )}

      {/* TAB 3: SECURITY & APP */}
      {tab === 'security' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form
            onSubmit={handleChangePassword}
            className="space-y-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5"
          >
            <h2 className="text-sm font-extrabold text-slate-900">Change Owner Password</h2>
            {pwdError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{pwdError}</p>
            )}
            <input
              type="password"
              placeholder="Current Password"
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
            />
            <input
              type="password"
              placeholder="New Password (min 6 chars)"
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm focus:border-[#0e7a28] focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 w-full cursor-pointer rounded-full bg-[#0b7a2a] text-sm font-extrabold text-white"
            >
              Update Password
            </button>
          </form>

          <div className="space-y-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_6px_22px_rgba(15,23,42,0.04)] sm:p-5">
            <h2 className="text-sm font-extrabold text-slate-900">App &amp; Data Backup</h2>
            <div className="space-y-2 rounded-2xl bg-slate-50 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">App Mode</span>
                <strong className="text-slate-900">
                  {isStandalone ? 'Installed PWA App' : 'Browser Mode'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Network</span>
                <strong className={isOnline ? 'text-[#0e7a28]' : 'text-amber-700'}>
                  {isOnline ? 'Online (Synced)' : 'Offline Mode'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Version</span>
                <strong className="text-slate-900">1.0.0</strong>
              </div>
            </div>

            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#e6f6ea] text-xs font-bold text-[#0e7a28]"
              >
                <i className="fa-solid fa-download" aria-hidden="true" />
                Install App on Device
              </button>
            )}

            <button
              type="button"
              onClick={handleExportBackup}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#b9e2c3] bg-[#f4fbf5] text-xs font-bold text-[#0e7a28]"
            >
              <i className="fa-solid fa-file-arrow-down" aria-hidden="true" />
              Export Full Store Backup (JSON)
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-100 bg-[#fdf1f1] text-xs font-bold text-[#b91c1c]"
            >
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[75] w-[90%] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-xs font-semibold text-white shadow-xl lg:bottom-6">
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
        activeNav="settings"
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
      activeNav="settings"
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
