import { formatINR } from '../../../data/dashboardMockData'

export function PaymentCollectionCard({ collection }) {
  return (
    <section className="rounded-[20px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
      <div className="flex items-baseline justify-between gap-1">
        <h2 className="truncate text-[13px] font-extrabold text-slate-900 sm:text-[15px]">
          Payment Collection{' '}
          <span className="text-[10.5px] font-medium text-slate-500">
            ({collection.periodLabel})
          </span>
        </h2>
        <span className="shrink-0 text-[13px] font-extrabold text-slate-900 sm:text-[15px]">
          {formatINR(collection.total)}
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {collection.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 text-[11.5px] sm:text-xs"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.iconBg}`}
              >
                <i className={`${item.icon} text-xs`} aria-hidden="true" />
              </div>
              <span className="truncate font-semibold text-slate-700">
                {item.label}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-extrabold text-slate-900">
                {formatINR(item.amount)}
              </span>
              <span className="w-7 text-right text-[10.5px] font-medium text-slate-500">
                {item.pct}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
