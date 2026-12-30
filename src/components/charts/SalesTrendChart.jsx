import { useState } from 'react'
import { formatINR, SALES_TREND_DATA } from '../../data/dashboardMockData'

const PERIOD_KEYS = ['7d', '30d', 'month']

export function SalesTrendChart() {
  const [period, setPeriod] = useState('7d')
  const [hovered, setHovered] = useState(null)

  const dataset = SALES_TREND_DATA[period]
  const points = dataset.points
  const maxVal = dataset.maxVal

  const svgW = 560
  const svgH = 165
  const padLeft = 8
  const padRight = 8
  const padTop = 10
  const padBottom = 6
  const chartW = svgW - padLeft - padRight
  const chartH = svgH - padTop - padBottom
  const slotW = chartW / points.length
  const barW = Math.min(34, slotW * 0.44)

  const getY = (val) => padTop + chartH - (val / maxVal) * chartH

  const lineCoords = points.map((p, idx) => ({
    x: padLeft + slotW * idx + slotW / 2,
    y: getY(p.profit),
    ...p,
  }))

  const linePath = lineCoords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')

  const activePoint = hovered !== null ? points[hovered] : null

  return (
    <section className="rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-5">
      {/* Header + Segmented Pill Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[14.5px] font-extrabold text-slate-900 sm:text-base">
            Sales Trend
          </h2>
          <p className="text-[11px] text-slate-500 sm:text-xs">{dataset.subtitle}</p>
        </div>

        <div className="inline-flex rounded-full border border-slate-200/80 bg-slate-50 p-0.5">
          {PERIOD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPeriod(key)
                setHovered(null)
              }}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-bold transition sm:px-3 sm:text-[11px] ${
                period === key
                  ? 'bg-[#0b7a2a] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {SALES_TREND_DATA[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Hover/Tap Readout */}
      {activePoint && (
        <div className="mt-2.5 flex items-center justify-between rounded-xl bg-[#f1faf3] px-3 py-1.5 text-[11px]">
          <span className="font-bold text-slate-800">{activePoint.label}</span>
          <div className="flex items-center gap-3">
            <span className="text-slate-600">
              Sales: <strong className="text-slate-900">{formatINR(activePoint.sales)}</strong>
            </span>
            <span className="text-slate-600">
              Profit: <strong className="text-[#0e7a28]">{formatINR(activePoint.profit)}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Combo Chart: Y-Axis + Green Bars + Lime Profit Line */}
      <div className="mt-3 flex items-stretch gap-2">
        {/* Y-Axis Labels */}
        <div className="flex h-[155px] w-8 shrink-0 flex-col justify-between pb-1 pt-1 text-right text-[10px] font-medium text-slate-500">
          {dataset.ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        {/* SVG Chart Body */}
        <div className="min-w-0 flex-1">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-[155px] w-full overflow-visible"
            preserveAspectRatio="none"
          >
            {/* Horizontal gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padTop + chartH * ratio
              return (
                <line
                  key={ratio}
                  x1={0}
                  y1={y}
                  x2={svgW}
                  y2={y}
                  stroke="#e8edf0"
                  strokeWidth="1"
                />
              )
            })}

            {/* Green Sales Bars */}
            {lineCoords.map((pt, idx) => {
              const barHeight = Math.max(6, chartH - (pt.y - padTop))
              const salesY = getY(pt.sales)
              const salesH = Math.max(8, padTop + chartH - salesY)
              return (
                <g
                  key={pt.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(idx)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => setHovered(idx === hovered ? null : idx)}
                >
                  <rect
                    x={pt.x - barW / 2}
                    y={salesY}
                    width={barW}
                    height={salesH}
                    rx="7"
                    ry="7"
                    fill={hovered === idx ? '#076121' : '#0b8f34'}
                    opacity={hovered !== null && hovered !== idx ? 0.65 : 1}
                  />
                  {/* Invisible hit area for easy touch tapping */}
                  <rect
                    x={pt.x - slotW / 2}
                    y={padTop}
                    width={slotW}
                    height={barHeight + (pt.y - padTop)}
                    fill="transparent"
                  />
                </g>
              )
            })}

            {/* Profit Trend Line */}
            <path
              d={linePath}
              fill="none"
              stroke="#97ea4f"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none"
            />

            {/* Profit Data Dots */}
            {lineCoords.map((pt, idx) => (
              <g key={`dot-${pt.label}`} className="pointer-events-none">
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hovered === idx ? 6.5 : 5}
                  fill="#ffffff"
                  stroke="#68cf2d"
                  strokeWidth="2.8"
                />
              </g>
            ))}
          </svg>

          {/* X-Axis Labels */}
          <div
            className="mt-1 grid text-center text-[10.5px] font-medium text-slate-500"
            style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
          >
            {points.map((p, idx) => (
              <span
                key={p.label}
                className={hovered === idx ? 'font-bold text-[#0e7a28]' : ''}
              >
                {p.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Centered Legend */}
      <div className="mt-2.5 flex items-center justify-center gap-6 text-[11px] font-semibold text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0b8f34]" />
          Sales
        </span>
        <span className="flex items-center gap-1.5">
          <span className="relative flex h-3 w-5 items-center justify-center">
            <span className="h-[2.5px] w-full rounded-full bg-[#8be445]" />
            <span className="absolute h-2 w-2 rounded-full border-2 border-[#68cf2d] bg-white" />
          </span>
          Profit
        </span>
      </div>
    </section>
  )
}
