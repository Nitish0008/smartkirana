import { useState } from 'react'
import { usePWAInstall } from '../../hooks/usePWAInstall'

export function PWAInstallBanner() {
  const { canInstall, showIOSGuide, shouldShowBanner, promptInstall, dismissBanner } =
    usePWAInstall()
  const [installing, setInstalling] = useState(false)

  if (!shouldShowBanner) return null

  const handleInstall = async () => {
    setInstalling(true)
    try {
      await promptInstall()
    } finally {
      setInstalling(false)
    }
  }

  return (
    <div className="fixed inset-x-3 bottom-[88px] z-40 mx-auto max-w-md lg:bottom-5 lg:left-auto lg:right-5 lg:mx-0 lg:w-[360px]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#b9e2c3] bg-white/95 p-3 shadow-[0_12px_32px_rgba(6,82,33,0.18)] backdrop-blur-md">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#075f25] to-[#148a34] text-white shadow-sm">
          <i className="fa-solid fa-store text-lg" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-extrabold text-slate-900">
            Install Smart Store App
          </p>
          {canInstall ? (
            <p className="text-[11px] leading-tight text-slate-500">
              Fast offline access from your home screen
            </p>
          ) : showIOSGuide ? (
            <p className="text-[11px] leading-snug text-slate-600">
              Tap <strong className="text-[#0b7a2a]">Share</strong>{' '}
              <i className="fa-solid fa-arrow-up-from-bracket text-[10px] text-[#0b7a2a]" aria-hidden="true" />{' '}
              then <strong className="text-slate-800">Add to Home Screen</strong>
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {canInstall && (
            <button
              type="button"
              onClick={handleInstall}
              disabled={installing}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#0a7a26] to-[#138c30] px-3.5 py-2 text-[11.5px] font-extrabold text-white shadow-xs transition active:scale-95 disabled:opacity-70"
            >
              {installing ? '...' : 'Install'}
            </button>
          )}
          <button
            type="button"
            onClick={dismissBanner}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
            aria-label="Dismiss install banner"
          >
            <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
