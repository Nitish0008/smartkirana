import { Badge } from '../../components/common/Badge'
import { usePWAInstall } from '../../hooks/usePWAInstall'

const HIGHLIGHTS = [
  {
    icon: 'fa-solid fa-qrcode',
    title: 'Instant Cash & UPI QR Billing',
    desc: 'Generate bills and show your own store UPI QR code for exact-amount payments.',
  },
  {
    icon: 'fa-solid fa-boxes-stacked',
    title: 'Inventory & Low-Stock Alerts',
    desc: 'Track stock-in purchases, suppliers, and get warned before items run out.',
  },
  {
    icon: 'fa-solid fa-book-open',
    title: 'Customer Credit (Udhar) Ledger',
    desc: 'Manage Paid, Credit, and Partial bills with WhatsApp PDF receipts.',
  },
  {
    icon: 'fa-solid fa-wifi',
    title: 'Offline-Ready PWA',
    desc: 'Install directly on Android, iPhone, or desktop and keep working smoothly.',
  },
]

export function AuthWebLayout({ title, subtitle, children, footer }) {
  const { canInstall, isOnline, promptInstall } = usePWAInstall()

  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-12">
      {/* Left Brand Showcase Panel (Desktop Web Only) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#064e20] via-[#0b772c] to-[#1a8e3d] p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 255, 255, 0.14) 1.2px, transparent 1.2px)',
            backgroundSize: '24px 24px',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 80% at 85% 20%, #000 20%, transparent 80%)',
            maskImage:
              'radial-gradient(ellipse 90% 80% at 85% 20%, #000 20%, transparent 80%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#6ee78e]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#10b981]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <i className="fa-solid fa-store text-lg" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">Smart Store</p>
              <p className="text-xs text-emerald-100">All-in-One Store Suite</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-50 ring-1 ring-white/20">
            <i
              className={`fa-solid ${isOnline ? 'fa-wifi' : 'fa-plane'} text-[11px]`}
              aria-hidden="true"
            />
            {isOnline ? 'Web + PWA Ready' : 'Offline Mode'}
          </span>
        </div>

        <div className="relative my-10 space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
              Run any store faster, smarter &amp; paperless.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-emerald-100">
              Built for all types of stores — Kirana, Medical, Clothing,
              Electronics, Hardware, Bakery &amp; more. Billing, inventory,
              customer credit, UPI QR payments, and profit analytics in one place.
            </p>
          </div>

          <div className="space-y-4">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
                  <i className={`${item.icon} text-sm`} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                  <p className="text-xs leading-relaxed text-emerald-100/90">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/15 pt-5 text-xs text-emerald-100">
          <span>Multi-store isolated workspace</span>
          {canInstall ? (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-green-800 shadow-sm transition hover:bg-emerald-50"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Install Desktop App
            </button>
          ) : (
            <span>v1.0 MVP</span>
          )}
        </div>
      </aside>

      {/* Right Form Area */}
      <main className="flex min-h-screen flex-col items-center justify-center p-6 lg:col-span-7 xl:p-12">
        <div className="w-full max-w-lg">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            </div>
            <Badge tone={isOnline ? 'green' : 'amber'} icon={isOnline ? 'fa-solid fa-circle' : 'fa-solid fa-plane'}>
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm shadow-slate-900/5">
            {children}
          </div>

          {footer && <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
