const STORES_KEY = 'smart_kirana_stores_v1'
const SESSION_KEY = 'smart_kirana_session_v1'

export const DEMO_STORE_CREDENTIALS = {
  storeId: 'STR-DEMO-001',
  storeName: 'Apex Smart Store',
  ownerName: 'Aarav Patel',
  mobile: '9876543210',
  email: 'demo@smartstore.app',
  password: 'Demo@123',
  businessType: 'General Retail Store',
  address: 'Shop 12, MG Road, Near City Plaza',
  city: 'Pune',
  state: 'Maharashtra',
  pinCode: '411001',
  gstNumber: '',
  upiId: 'apexstore@ybl',
  upiPayeeName: 'Apex Smart Store',
  upiQrImage: '',
  qrDisplayMode: 'AUTO',
  whatsappNumber: '9876543210',
  billPrefix: 'AST',
  lowStockThreshold: 5,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function safeWrite(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function getAllStores() {
  const stores = safeRead(STORES_KEY, [])
  const hasDemo = stores.some((s) => s.storeId === DEMO_STORE_CREDENTIALS.storeId)
  if (!hasDemo) {
    const seeded = [DEMO_STORE_CREDENTIALS, ...stores]
    safeWrite(STORES_KEY, seeded)
    return seeded
  }
  return stores
}

export function saveAllStores(stores) {
  safeWrite(STORES_KEY, stores)
}

export function findStoreByIdentifier(identifier, method) {
  const normalized = identifier.trim().toLowerCase()
  return getAllStores().find((store) => {
    if (method === 'email') {
      return store.email && store.email.toLowerCase() === normalized
    }
    return store.mobile === identifier.trim()
  })
}

export function createStoreRecord(payload) {
  const stores = getAllStores()
  const mobileExists = stores.some((s) => s.mobile === payload.mobile.trim())
  if (mobileExists) {
    throw new Error('A store with this mobile number is already registered.')
  }
  if (
    payload.email?.trim() &&
    stores.some((s) => s.email?.toLowerCase() === payload.email.trim().toLowerCase())
  ) {
    throw new Error('A store with this email address is already registered.')
  }

  const storeId = `STR-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    100 + Math.random() * 900
  )}`

  const record = {
    storeId,
    ownerName: payload.ownerName.trim(),
    mobile: payload.mobile.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password, // MVP local storage only; backend uses BCrypt + JWT
    storeName: payload.storeName.trim(),
    businessType: payload.businessType || 'General Retail Store',
    address: payload.address.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    pinCode: payload.pinCode.trim(),
    upiId: payload.upiId.trim(),
    upiPayeeName: payload.upiPayeeName.trim() || payload.storeName.trim(),
    upiQrImage: payload.upiQrImage || '',
    qrDisplayMode: payload.qrDisplayMode || 'AUTO',
    whatsappNumber: payload.whatsappNumber?.trim() || payload.mobile.trim(),
    billPrefix: (payload.billPrefix || 'INV').trim().toUpperCase(),
    lowStockThreshold:
      payload.lowStockThreshold === '' ? 5 : Number(payload.lowStockThreshold),
    createdAt: new Date().toISOString(),
  }

  stores.push(record)
  saveAllStores(stores)
  return record
}

export function getSavedSession() {
  return safeRead(SESSION_KEY, null)
}

export function saveSession(store, rememberMe = true) {
  const session = {
    storeId: store.storeId,
    ownerName: store.ownerName,
    storeName: store.storeName,
    businessType: store.businessType || 'General Retail Store',
    mobile: store.mobile,
    email: store.email,
    address: store.address || '',
    city: store.city,
    state: store.state,
    pinCode: store.pinCode || '',
    gstNumber: store.gstNumber || '',
    upiId: store.upiId,
    upiPayeeName: store.upiPayeeName,
    upiQrImage: store.upiQrImage || '',
    qrDisplayMode: store.qrDisplayMode || 'AUTO',
    whatsappNumber: store.whatsappNumber || store.mobile,
    billPrefix: store.billPrefix || 'INV',
    lowStockThreshold: store.lowStockThreshold ?? 5,
    rememberMe,
    loggedInAt: new Date().toISOString(),
  }
  safeWrite(SESSION_KEY, session)
  return session
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY)
}

export function updateStoreUpi(
  storeId,
  { upiId, upiPayeeName, upiQrImage, qrDisplayMode }
) {
  const stores = getAllStores()
  let updatedRecord = null
  const updatedStores = stores.map((s) => {
    if (s.storeId !== storeId) return s
    updatedRecord = {
      ...s,
      upiId: upiId !== undefined ? upiId.trim() : s.upiId,
      upiPayeeName:
        upiPayeeName !== undefined
          ? (upiPayeeName || s.storeName).trim()
          : s.upiPayeeName,
      upiQrImage: upiQrImage !== undefined ? upiQrImage : s.upiQrImage || '',
      qrDisplayMode: qrDisplayMode || s.qrDisplayMode || 'AUTO',
    }
    return updatedRecord
  })
  saveAllStores(updatedStores)

  if (updatedRecord) {
    const currentSession = getSavedSession()
    return saveSession(updatedRecord, currentSession?.rememberMe ?? true)
  }
  return getSavedSession()
}

export function updateStoreProfile(storeId, profileData) {
  const stores = getAllStores()
  let updatedRecord = null
  const updatedStores = stores.map((s) => {
    if (s.storeId !== storeId) return s
    updatedRecord = {
      ...s,
      storeName: profileData.storeName?.trim() || s.storeName,
      ownerName: profileData.ownerName?.trim() || s.ownerName,
      businessType: profileData.businessType || s.businessType,
      mobile: profileData.mobile?.trim() || s.mobile,
      email: profileData.email !== undefined ? profileData.email.trim().toLowerCase() : s.email,
      address: profileData.address !== undefined ? profileData.address.trim() : s.address,
      city: profileData.city !== undefined ? profileData.city.trim() : s.city,
      state: profileData.state !== undefined ? profileData.state.trim() : s.state,
      pinCode: profileData.pinCode !== undefined ? profileData.pinCode.trim() : s.pinCode,
      upiId: profileData.upiId !== undefined ? profileData.upiId.trim() : s.upiId,
      upiPayeeName:
        profileData.upiPayeeName !== undefined
          ? profileData.upiPayeeName.trim() || profileData.storeName?.trim() || s.storeName
          : s.upiPayeeName,
      upiQrImage:
        profileData.upiQrImage !== undefined ? profileData.upiQrImage : s.upiQrImage || '',
      qrDisplayMode: profileData.qrDisplayMode || s.qrDisplayMode || 'AUTO',
      whatsappNumber:
        profileData.whatsappNumber !== undefined
          ? profileData.whatsappNumber.trim()
          : s.whatsappNumber,
      billPrefix:
        profileData.billPrefix !== undefined
          ? (profileData.billPrefix.trim() || 'INV').toUpperCase()
          : s.billPrefix,
      lowStockThreshold:
        profileData.lowStockThreshold !== undefined
          ? Number(profileData.lowStockThreshold)
          : s.lowStockThreshold,
      gstNumber:
        profileData.gstNumber !== undefined
          ? profileData.gstNumber.trim().toUpperCase()
          : s.gstNumber || '',
    }
    return updatedRecord
  })
  saveAllStores(updatedStores)

  if (updatedRecord) {
    const currentSession = getSavedSession()
    return saveSession(updatedRecord, currentSession?.rememberMe ?? true)
  }
  return getSavedSession()
}

export function changeStorePassword(storeId, { currentPassword, newPassword }) {
  const stores = getAllStores()
  const store = stores.find((s) => s.storeId === storeId)
  if (!store) throw new Error('Store account not found.')
  if (store.password !== currentPassword) {
    throw new Error('Current password is incorrect.')
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.')
  }
  const updated = stores.map((s) =>
    s.storeId === storeId ? { ...s, password: newPassword } : s
  )
  saveAllStores(updated)
  return true
}

export function getStoreRecord(storeId) {
  return getAllStores().find((s) => s.storeId === storeId) || null
}
