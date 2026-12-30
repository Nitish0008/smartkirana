import { formatINR } from '../../../data/dashboardMockData'

export function PaymentModeDonut({
  periodLabel = 'This Month',
  cash = 0,
  upi = 0,
  credit = 0,
  collection = 0,
}) {
  const total = cash + upi + credit
  const denom = total || 1
  const cashPct = Math.round((cash / denom) * 100)
  const upiPct = Math.round((upi / denom) * 100)
  const creditPct = total > 0 ? Math.max(0, 100 - cashPct - upiPct) : 0

  const r = 46
  const circ = 2 * Math.PI * r
  const cashDash = (cash / denom) * circ
  const upiDash = (upi / denom) * circ
  const creditDash = (credit / denom) * circ

  const rows = [
    { label: 'Cash', pct: cashPct, value: cash, color: '#0b7a2a' },
    { label: 'UPI QR', pct: upiPct, value: upi, color: '#0ea5e9' },
    { label: 'Credit', pct: creditPct, value: credit, color: '#f59e0b' },
  ]

  return (
    <section className="flex h-full min-w-0 flex-col rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <h2 className="text-[14px] font-extrabold text-slate-900">Payment Mode</h2>
        <span className="text-[10.5px] font-semibold text-slate-400">
          ({periodLabel})
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-3">
        {/* Donut SVG */}
        <div className="relative h-[126px] w-[126px] shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="#edf2f0"
              strokeWidth="16"
            />
            {total > 0 && (
              <>
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke="#0b7a2a"
                  strokeWidth="16"
                  strokeDasharray={`${cashDash} ${circ}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="16"
                  strokeDasharray={`${upiDash} ${circ}`}
                  strokeDashoffset={-cashDash}
                />
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="16"
                  strokeDasharray={`${creditDash} ${circ}`}
                  strokeDashoffset={-(cashDash + upiDash)}
                />
              </>
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center leading-tight">
            <span className="text-[13px] font-extrabold text-slate-900">
              {formatINR(collection)}
            </span>
            <span className="text-[9.5px] font-semibold text-slate-500">
              Collection
            </span>
          </div>
        </div>

        {/* Breakdown Legend */}
        <div className="w-full min-w-0 flex-1 space-y-2.5">
          {rows.map((item) => (
            <div key={item.label} className="flex items-start justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                  style={{ backgroundColor: item.color }}
                />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[11.5px] font-bold text-slate-800">
                    {item.label}
                  </p>
                  <p className="text-[11px] font-extrabold text-slate-900">
                    {formatINR(item.value)}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-[11px] font-bold text-slate-500">
                {item.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
