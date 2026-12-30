import { createContext, useContext, useState } from 'react'
import {
  changeStorePassword,
  clearSession,
  createStoreRecord,
  findStoreByIdentifier,
  getSavedSession,
  saveSession,
  updateStoreProfile,
  updateStoreUpi,
} from './auth.service'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getSavedSession())
  const [flashMessage, setFlashMessage] = useState('')

  const registerStore = (formData) => {
    const store = createStoreRecord(formData)
    setFlashMessage(
      `"${store.storeName}" (Owner: ${store.ownerName}) registered! ID: ${store.storeId}. Please sign in.`
    )
    return store
  }

  const login = ({ method, identifier, password, rememberMe }) => {
    const store = findStoreByIdentifier(identifier, method)
    if (!store) {
      throw new Error(
        method === 'mobile'
          ? 'No store found with this mobile number. Please register first.'
          : 'No store found with this email address. Please register first.'
      )
    }
    if (store.password !== password) {
      throw new Error('Incorrect password. Please try again.')
    }
    const nextSession = saveSession(store, rememberMe)
    setSession(nextSession)
    setFlashMessage('')
    return nextSession
  }

  const logout = () => {
    clearSession()
    setSession(null)
  }

  const updateUpiDetails = (upiPayload) => {
    if (!session?.storeId) return null
    const nextSession = updateStoreUpi(session.storeId, upiPayload)
    setSession(nextSession)
    return nextSession
  }

  const updateProfile = (profileData) => {
    if (!session?.storeId) return null
    const nextSession = updateStoreProfile(session.storeId, profileData)
    setSession(nextSession)
    return nextSession
  }

  const updatePassword = (payload) => {
    if (!session?.storeId) throw new Error('Not signed in')
    return changeStorePassword(session.storeId, payload)
  }

  const clearFlash = () => setFlashMessage('')

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        flashMessage,
        registerStore,
        login,
        logout,
        updateUpiDetails,
        updateProfile,
        updatePassword,
        clearFlash,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
