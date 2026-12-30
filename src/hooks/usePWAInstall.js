import { useEffect, useState } from 'react'

const DISMISS_KEY = 'smart_store_pwa_dismissed_at'
const DISMISS_COOLDOWN_MS = 24 * 60 * 60 * 1000 // 24 hours

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function detectIOS() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent.toLowerCase()
  return /iphone|ipad|ipod/.test(ua) && !window.MSStream
}

function detectIsDismissed() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    return Date.now() - Number(raw) < DISMISS_COOLDOWN_MS
  } catch {
    return false
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredPwaPrompt || null : null
  )
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [isStandalone, setIsStandalone] = useState(detectStandalone)
  const [isIOS] = useState(detectIOS)
  const [dismissed, setDismissed] = useState(detectIsDismissed)

  useEffect(() => {
    // Sync in case the inline <head> listener captured it before mount
    if (window.__deferredPwaPrompt) {
      setDeferredPrompt(window.__deferredPwaPrompt)
    }

    const handleBeforeInstall = (event) => {
      event.preventDefault()
      window.__deferredPwaPrompt = event
      setDeferredPrompt(event)
    }
    const handlePromptReady = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt)
      }
    }
    const handleInstalled = () => {
      setIsStandalone(true)
      window.__deferredPwaPrompt = null
      setDeferredPrompt(null)
    }
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('pwa-prompt-ready', handlePromptReady)
    window.addEventListener('appinstalled', handleInstalled)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('pwa-prompt-ready', handlePromptReady)
      window.removeEventListener('appinstalled', handleInstalled)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const promptInstall = async () => {
    const promptEvent = deferredPrompt || window.__deferredPwaPrompt
    if (!promptEvent) return false
    promptEvent.prompt()
    const choice = await promptEvent.userChoice
    window.__deferredPwaPrompt = null
    setDeferredPrompt(null)
    if (choice.outcome === 'accepted') {
      setIsStandalone(true)
      return true
    }
    return false
  }

  const dismissBanner = () => {
    setDismissed(true)
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // Ignore storage errors
    }
  }

  const canInstall = Boolean(deferredPrompt) && !isStandalone
  const showIOSGuide = isIOS && !isStandalone

  return {
    canInstall,
    showIOSGuide,
    shouldShowBanner: !dismissed && (canInstall || showIOSGuide),
    isStandalone,
    isOnline,
    isIOS,
    promptInstall,
    dismissBanner,
  }
}
