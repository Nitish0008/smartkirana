import { useState } from 'react'
import { formatINR } from '../../../data/dashboardMockData'

function computeNiceMax(maxRaw) {
  if (maxRaw <= 0) return 10000
  const target = maxRaw * 1.18
  const mag = Math.pow(10, Math.floor(Math.log10(target)))
  const norm = target / mag
  let nice = 10
  if (norm <= 1.2) nice = 1.2
  else if (norm <= 2) nice = 2
  else if (norm <= 2.5) nice = 2.5
  else if (norm <= 5) nice = 5
  return nice * mag
}

function formatTick(val) {
  if (val <= 0) return '0'
  if (val >= 100000) return `${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`
  if (val >= 1000) return `${Math.round(val / 1000)}K`
  return String(Math.round(val))
}

export function ReportTrendChart({ title = 'Sales Trend', points = [] }) {
  const [hovered, setHovered] = useState(null)

  const maxRaw = Math.max(
    0,
    ...points.map((p) => Math.max(p.sales || 0, p.profit || 0))
  )
  const maxVal = computeNiceMax(maxRaw)
  const ticks = [1, 0.8, 0.6, 0.4, 0.2, 0].map((r) => formatTick(maxVal * r))

  const svgW = 360
  const svgH = 148
  const padL = 8
  const padR = 8
  const padT = 8
  const padB = 4
  const chartW = svgW - padL - padR
  const chartH = svgH - padT - padB
  const count = Math.max(1, points.length)
  const slotW = chartW / count
  const barW = Math.min(34, Math.max(12, slotW * 0.46))

  const getY = (val) => padT + chartH - (Math.max(0, val) / maxVal) * chartH

  const coords = points.map((p, idx) => ({
    x: padL + slotW * idx + slotW / 2,
    ySales: getY(p.sales || 0),
    yProfit: getY(p.profit || 0),
    ...p,
  }))

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yProfit.toFixed(1)}`)
    .join(' ')

  const active = hovered !== null ? points[hovered] : null

  return (
    <section className="flex h-full min-w-0 flex-col rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <i className="fa-solid fa-chart-column text-sm text-[#0b7a2a]" aria-hidden="true" />
          <h2 className="text-[14px] font-extrabold text-slate-900">{title}</h2>
        </div>

        <div className="flex items-center gap-3 text-[10.5px] font-semibold text-slate-600">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0b8f34]" />
            Sales
          </span>
          <span className="flex items-center gap-1">
            <span className="relative flex h-2.5 w-4 items-center justify-center">
              <span className="h-[2.5px] w-full rounded-full bg-[#8be445]" />
              <span className="absolute h-2 w-2 rounded-full border-2 border-[#68cf2d] bg-white" />
            </span>
            Profit
          </span>
        </div>
      </div>

      {active && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f1faf3] px-2.5 py-1 text-[10.5px]">
          <span className="font-bold text-slate-800">
            {active.label} {active.subLabel ? `(${active.subLabel})` : ''}
          </span>
          <div className="flex items-center gap-2.5">
            <span className="text-slate-600">
              Sales: <strong className="text-slate-900">{formatINR(active.sales)}</strong>
            </span>
            <span className="text-slate-600">
              Profit:{' '}
              <strong
                className={
                  (active.netProfit ?? active.profit) >= 0
                    ? 'text-[#0e7a28]'
                    : 'text-rose-600'
                }
              >
                {formatINR(active.netProfit ?? active.profit)}
              </strong>
            </span>
          </div>
        </div>
      )}

      <div className="mt-3 flex min-w-0 flex-1 items-stretch gap-1.5">
        <div className="flex h-[148px] w-8 shrink-0 flex-col justify-between py-0.5 text-right text-[9.5px] font-medium text-slate-500">
          {ticks.map((t, idx) => (
            <span key={`${t}-${idx}`}>{t}</span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-[148px] w-full overflow-visible"
            preserveAspectRatio="none"
          >
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((r) => {
              const y = padT + chartH * r
              return (
                <line
                  key={r}
                  x1={0}
                  y1={y}
                  x2={svgW}
                  y2={y}
                  stroke="#e8edf0"
                  strokeWidth="1"
                />
              )
            })}

            {coords.map((pt, idx) => {
              const barH = Math.max(pt.sales > 0 ? 6 : 2, padT + chartH - pt.ySales)
              return (
                <g
                  key={pt.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setHovered(hovered === idx ? null : idx)}
                >
                  <rect
                    x={pt.x - barW / 2}
                    y={pt.sales > 0 ? pt.ySales : padT + chartH - 2}
                    width={barW}
                    height={barH}
                    rx="5"
                    ry="5"
                    fill={
                      pt.sales > 0
                        ? hovered === idx
                          ? '#076121'
                          : '#0b8f34'
                        : '#d8e8dc'
                    }
                    opacity={hovered !== null && hovered !== idx ? 0.62 : 1}
                  />
                  <rect
                    x={pt.x - slotW / 2}
                    y={padT}
                    width={slotW}
                    height={chartH}
                    fill="transparent"
                  />
                </g>
              )
            })}

            {coords.length > 1 && (
              <path
                d={linePath}
                fill="none"
                stroke="#97ea4f"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none"
              />
            )}

            {coords.map((pt, idx) => (
              <circle
                key={`dot-${pt.label}`}
                cx={pt.x}
                cy={pt.yProfit}
                r={hovered === idx ? 5.5 : 4}
                fill="#ffffff"
                stroke="#68cf2d"
                strokeWidth="2.5"
                className="pointer-events-none"
              />
            ))}
          </svg>

          <div
            className="mt-1 grid gap-0.5 text-center"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {points.map((p, idx) => (
              <div
                key={p.label}
                className="cursor-pointer leading-tight"
                onClick={() => setHovered(hovered === idx ? null : idx)}
              >
                <p
                  className={`truncate text-[10px] font-bold ${
                    hovered === idx ? 'text-[#0b7a2a]' : 'text-slate-700'
                  }`}
                >
                  {p.label}
                </p>
                {p.subLabel && count <= 6 && (
                  <p className="truncate text-[8.5px] font-medium text-slate-400">
                    {p.subLabel}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
