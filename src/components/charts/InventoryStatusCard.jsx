export function InventoryStatusCard({ inventory }) {
  const { total, inStock, lowStock, outOfStock } = inventory
  const r = 40
  const circ = 2 * Math.PI * r
  const gap = 3

  const inLen = Math.max(0, (inStock / total) * circ - gap)
  const lowLen = Math.max(0, (lowStock / total) * circ - gap)
  const outLen = Math.max(0, (outOfStock / total) * circ - gap)

  const inOffset = 0
  const lowOffset = -(inLen + gap)
  const outOffset = -(inLen + lowLen + gap * 2)

  const legend = [
    { label: 'In Stock', value: inStock, dot: 'bg-[#0e8d31]' },
    { label: 'Low Stock', value: lowStock, dot: 'bg-[#f59e0b]' },
    { label: 'Out of Stock', value: outOfStock, dot: 'bg-[#e11d48]' },
  ]

  return (
    <section className="rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
      <h2 className="text-[13.5px] font-extrabold text-slate-900 sm:text-[15px]">
        Inventory Status
      </h2>

      <div className="mt-3 flex items-center gap-3 sm:gap-4">
        {/* Donut Ring Chart */}
        <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#eef2f6"
              strokeWidth="12"
            />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#0e8d31"
              strokeWidth="12"
              strokeDasharray={`${inLen} ${circ}`}
              strokeDashoffset={inOffset}
            />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="12"
              strokeDasharray={`${lowLen} ${circ}`}
              strokeDashoffset={lowOffset}
            />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#e11d48"
              strokeWidth="12"
              strokeDasharray={`${outLen} ${circ}`}
              strokeDashoffset={outOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
            <span className="text-[17px] font-extrabold text-slate-900 sm:text-xl">
              {total}
            </span>
            <span className="text-[9.5px] font-medium text-slate-500">
              Products
            </span>
          </div>
        </div>

        {/* Legend List */}
        <div className="min-w-0 flex-1 space-y-2.5">
          {legend.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-1 text-[11px] sm:text-xs"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-slate-600">
                <span className={`h-2 w-2 shrink-0 rounded-full ${row.dot}`} />
                <span className="truncate font-medium">{row.label}</span>
              </span>
              <span className="font-extrabold text-slate-900">{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
