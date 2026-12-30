import { usePWAInstall } from '../../hooks/usePWAInstall'

const MOBILE_FEATURES = [
  {
    icon: 'fa-solid fa-receipt',
    label: 'Easy Billing',
  },
  {
    icon: 'fa-solid fa-cubes',
    label: 'Stock Management',
  },
  {
    icon: 'fa-solid fa-qrcode',
    label: 'UPI Payments',
  },
]

export function AuthMobileLayout({
  title,
  emoji,
  subtitle,
  showBack = false,
  onBack,
  showFeatureStrip = true,
  children,
  footer,
}) {
  const { canInstall, isStandalone, isOnline, promptInstall } = usePWAInstall()

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-[#f8fbf8]">
      {/* Rich Textured Emerald Hero Header */}
      <header className="safe-top relative overflow-hidden bg-gradient-to-br from-[#064e20] via-[#0b772c] to-[#1e9842] pb-20 text-white">
        {/* Ambient radial light blooms */}
        <div
          className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-[#6ee78e]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-[#10b981]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-72 rounded-full bg-[#86efac]/20 blur-2xl"
          aria-hidden="true"
        />

        {/* Subtle fading dot-grid micro-texture */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 255, 255, 0.16) 1.1px, transparent 1.1px)',
            backgroundSize: '20px 20px',
            WebkitMaskImage:
              'radial-gradient(ellipse 95% 90% at 78% 28%, #000 18%, transparent 78%)',
            maskImage:
              'radial-gradient(ellipse 95% 90% at 78% 28%, #000 18%, transparent 78%)',
          }}
          aria-hidden="true"
        />

        {/* Soft diagonal light-ray ribbons */}
        <svg
          viewBox="0 0 390 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="heroRibbonA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="heroRibbonB" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M170,-20 C230,45 315,15 410,95 L410,-20 Z"
            fill="url(#heroRibbonA)"
          />
          <path
            d="M-20,130 C95,85 210,165 410,60 L410,220 L-20,220 Z"
            fill="url(#heroRibbonB)"
          />
          <circle
            cx="336"
            cy="74"
            r="68"
            fill="none"
            stroke="rgba(255,255,255,0.10)"
            strokeWidth="1.5"
          />
          <circle
            cx="336"
            cy="74"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
        </svg>

        {/* Minimal Glass Icon Accents on the Right (Universal for all stores) */}
        <div
          className="pointer-events-none absolute right-5 top-[74px] hidden min-[340px]:block"
          aria-hidden="true"
        >
          <div className="relative h-24 w-24">
            <div className="absolute right-0 top-2 flex h-14 w-14 rotate-6 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg shadow-green-950/15 backdrop-blur-md">
              <i className="fa-solid fa-store text-2xl text-white/95" />
            </div>
            <div className="absolute left-1 top-0 flex h-9 w-9 -rotate-12 items-center justify-center rounded-xl border border-white/20 bg-white/12 shadow-md backdrop-blur-md">
              <i className="fa-solid fa-qrcode text-sm text-emerald-100" />
            </div>
            <div className="absolute bottom-0 right-10 flex h-9 w-9 rotate-3 items-center justify-center rounded-xl border border-white/20 bg-white/12 shadow-md backdrop-blur-md">
              <i className="fa-solid fa-receipt text-sm text-emerald-100" />
            </div>
          </div>
        </div>

        {/* Brand Top Row */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-1">
          <div className="flex items-center gap-3">
            {showBack ? (
              <button
                type="button"
                onClick={onBack}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-white/95 text-[#0e7a28] shadow-sm active:scale-95"
                aria-label="Go back"
              >
                <i className="fa-solid fa-arrow-left text-base" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0e7a28] shadow-md shadow-green-950/15">
                <i className="fa-solid fa-store text-xl" aria-hidden="true" />
              </div>
            )}
            <div>
              <p className="text-[20px] font-bold leading-tight tracking-tight text-white">
                Smart Store
              </p>
              <p className="text-[12px] font-medium text-emerald-100/95">
                {isStandalone ? 'Mobile App' : 'Store Manager PWA'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-1 text-[11px] font-semibold text-amber-50 ring-1 ring-amber-200/40 backdrop-blur-sm">
                <i className="fa-solid fa-plane text-[10px]" aria-hidden="true" />
                Offline
              </span>
            )}
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#0e7a28] shadow-sm active:bg-emerald-50"
              >
                <i className="fa-solid fa-download text-[10px]" aria-hidden="true" />
                Install
              </button>
            )}
          </div>
        </div>

        {/* Hero Greeting */}
        <div className="relative z-10 mt-6 max-w-[70%] px-5">
          <h1 className="flex items-center gap-2 text-[26px] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
            <span>{title}</span>
            {emoji && (
              <span className="inline-block text-[24px] leading-none" aria-hidden="true">
                {emoji}
              </span>
            )}
          </h1>
          <p className="mt-1.5 text-[13px] leading-[1.45] text-emerald-50/95">
            {subtitle}
          </p>
        </div>

        {/* Layered Curved Wave Divider */}
        <div
          className="pointer-events-none absolute inset-x-0 -bottom-px z-10 leading-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 390 64"
            preserveAspectRatio="none"
            className="block h-[54px] w-full"
          >
            <path
              d="M0,26 C72,4 162,48 258,28 C316,16 356,22 390,34 L390,64 L0,64 Z"
              fill="#35a351"
              fillOpacity="0.55"
            />
            <path
              d="M0,42 C82,2 184,2 272,40 C318,60 356,52 390,38 L390,64 L0,64 Z"
              fill="#f8fbf8"
            />
          </svg>
        </div>
      </header>

      {/* Floating White Card overlapping the curved wave */}
      <main className="relative z-20 -mt-12 flex flex-1 flex-col px-4">
        <div className="w-full rounded-[26px] border border-white/80 bg-white px-5 py-6 shadow-[0_12px_36px_rgba(15,45,25,0.09)]">
          {children}
        </div>

        {footer && (
          <div className="mt-4 text-center text-[13px] text-slate-600">{footer}</div>
        )}

        {/* Bottom 3-Column Feature Strip */}
        {showFeatureStrip && (
          <section className="mt-6 grid grid-cols-3 items-start px-1 pb-4">
            {MOBILE_FEATURES.map((item, idx) => (
              <div
                key={item.label}
                className={`flex flex-col items-center text-center ${
                  idx > 0 ? 'border-l border-slate-200/80' : ''
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf7ec] text-[#0e7a28]">
                  <i className={`${item.icon} text-[19px]`} aria-hidden="true" />
                </div>
                <span className="mt-2 px-1 text-[11.5px] font-bold leading-tight text-slate-800">
                  {item.label}
                </span>
              </div>
            ))}
          </section>
        )}

        <div className="flex-1" />
      </main>

      {/* Subtle Soft Green Wave Footer Accent */}
      <div
        className="pointer-events-none relative mt-2 w-full overflow-hidden leading-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 390 46"
          preserveAspectRatio="none"
          className="safe-bottom-bar block h-[42px] w-full"
        >
          <path
            d="M0,26 C92,2 194,40 296,18 C338,8 368,14 390,22 L390,46 L0,46 Z"
            fill="#d9eedd"
            fillOpacity="0.85"
          />
          <path
            d="M0,34 C110,16 218,44 390,24 L390,46 L0,46 Z"
            fill="#c7e6ce"
            fillOpacity="0.55"
          />
        </svg>
      </div>
    </div>
  )
}
