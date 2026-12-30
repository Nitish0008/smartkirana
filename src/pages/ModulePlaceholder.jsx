import { useAuth } from '../auth/AuthContext'
import { useIsDesktopWeb } from '../hooks/useMediaQuery'
import { MobileShellLayout } from '../layouts/mobile/MobileShellLayout'
import { WebShellLayout } from '../layouts/web/WebShellLayout'

export function ModulePlaceholder({ title = 'Coming Soon', description, onNavigate, onLogout }) {
  const { session } = useAuth()
  const isDesktopWeb = useIsDesktopWeb()

  const content = (
    <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-[#b6dfc0] bg-white p-8 text-center shadow-xs">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f6ea] text-[#0e7a28]">
        <i className="fa-solid fa-layer-group text-2xl" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-xl font-extrabold text-slate-900">{title}</h1>
      <p className="mt-1.5 text-sm text-slate-500">
        {description || 'This module is scheduled next in your Smart Store build.'}
      </p>
      <button
        type="button"
        onClick={() => onNavigate?.('/dashboard')}
        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a2a] px-5 py-2.5 text-xs font-bold text-white"
      >
        <i className="fa-solid fa-arrow-left" aria-hidden="true" />
        Back to Dashboard
      </button>
    </div>
  )

  if (isDesktopWeb) {
    return (
      <WebShellLayout store={session} onNavigate={onNavigate} onLogout={onLogout}>
        {content}
      </WebShellLayout>
    )
  }

  return (
    <MobileShellLayout
      store={session}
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
