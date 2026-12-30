import { formatINR } from '../../../data/dashboardMockData'

export function HeroKpiCards({ overview }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
      {/* Left: Total Sales Hero Card (Rich Emerald Gradient + Wave Sparkline) */}
      <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#066926] via-[#0b7e2f] to-[#085c21] p-3.5 text-white shadow-[0_8px_22px_rgba(7,102,38,0.22)] sm:p-5">
        <svg
          viewBox="0 0 220 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-20"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="salesWaveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65ea88" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0a6f28" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M0,78 C28,74 42,60 66,64 C88,68 108,42 132,48 C154,52 178,18 220,16 L220,90 L0,90 Z"
            fill="url(#salesWaveFill)"
          />
          <path
            d="M0,78 C28,74 42,60 66,64 C88,68 108,42 132,48 C154,52 178,18 220,16"
            fill="none"
            stroke="#9af7b2"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/18 text-white ring-1 ring-white/25 sm:h-11 sm:w-11">
            <i className="fa-solid fa-wallet text-base sm:text-lg" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <p className="truncate text-[10.5px] font-medium text-emerald-50 sm:text-xs">
                Total Sales (Today)
              </p>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-white/18 px-1.5 py-0.5 text-[9.5px] font-bold text-white ring-1 ring-white/20 sm:px-2 sm:text-[10.5px]">
                <span className="text-[8px]">▲</span>
                {overview.salesTrend}
              </span>
            </div>

            <p className="mt-1 text-[20px] font-extrabold leading-tight tracking-tight sm:text-[26px]">
              {formatINR(overview.totalSales)}
            </p>
          </div>
        </div>
      </div>

      {/* Right: Profit Hero Card (Crisp White + 4 Ascending Green Bars) */}
      <div className="relative overflow-hidden rounded-[20px] border border-slate-100 bg-white p-3.5 text-slate-900 shadow-[0_6px_20px_rgba(15,23,42,0.05)] sm:p-5">
        <div
          className="pointer-events-none absolute bottom-2 right-3 flex items-end gap-1.5 sm:bottom-3 sm:right-4 sm:gap-2"
          aria-hidden="true"
        >
          <span className="h-3.5 w-2 rounded-t-[4px] bg-gradient-to-t from-[#a7e6b7] to-[#4bc46c] sm:h-5 sm:w-2.5" />
          <span className="h-5 w-2 rounded-t-[4px] bg-gradient-to-t from-[#8fe0a3] to-[#2eb353] sm:h-7 sm:w-2.5" />
          <span className="h-7 w-2 rounded-t-[4px] bg-gradient-to-t from-[#75d98e] to-[#1aa240] sm:h-9 sm:w-2.5" />
          <span className="h-9 w-2 rounded-t-[4px] bg-gradient-to-t from-[#5ad078] to-[#0e8930] sm:h-12 sm:w-2.5" />
        </div>

        <div className="relative z-10 flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf7ed] text-[#0e7a28] sm:h-11 sm:w-11">
            <i className="fa-solid fa-chart-simple text-base sm:text-lg" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <p className="truncate text-[10.5px] font-medium text-slate-500 sm:text-xs">
                Profit (Today)
              </p>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#e6f6ea] px-1.5 py-0.5 text-[9.5px] font-bold text-[#0e7a28] sm:px-2 sm:text-[10.5px]">
                <span className="text-[8px]">▲</span>
                {overview.profitTrend}
              </span>
            </div>

            <p className="mt-1 text-[20px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[26px]">
              {formatINR(overview.profit)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
