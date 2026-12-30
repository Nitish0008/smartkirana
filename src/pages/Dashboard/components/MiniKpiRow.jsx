import { formatINR } from '../../../data/dashboardMockData'

export function MiniKpiRow({ overview }) {
  const cards = [
    {
      label: 'Bills',
      value: String(overview.billsCount),
      meta: overview.billsDelta,
      metaColor: 'text-[#0b7a2a]',
      metaArrow: '▲',
      labelColor: 'text-[#1e40af]',
      icon: 'fa-solid fa-receipt',
      cardBg: 'bg-gradient-to-b from-[#dbeafe] to-[#bfdbfe] border-[#93c5fd]',
      iconBg: 'bg-[#1d4ed8] text-white shadow-xs',
    },
    {
      label: 'Customer Due',
      value: formatINR(overview.customerDue),
      meta: `${overview.dueCustomers} customers`,
      metaColor: 'text-[#9a3412]',
      labelColor: 'text-[#9a3412]',
      icon: 'fa-solid fa-user-group',
      cardBg: 'bg-gradient-to-b from-[#fff3e0] to-[#ffe4bf] border-[#f6c989]',
      iconBg: 'bg-[#ea7a12] text-white shadow-xs',
    },
    {
      label: 'Products',
      value: String(overview.totalProducts),
      meta: `${overview.lowStockCount} low stock`,
      metaColor: 'text-[#be123c]',
      metaArrow: '▼',
      labelColor: 'text-[#5b21b6]',
      icon: 'fa-solid fa-cube',
      cardBg: 'bg-gradient-to-b from-[#f0eaff] to-[#e2d7ff] border-[#c4b5fd]',
      iconBg: 'bg-[#7c3aed] text-white shadow-xs',
    },
    {
      label: 'Purchases',
      value: formatINR(overview.purchases),
      meta: overview.purchasesNote,
      metaColor: 'text-[#0f766e]',
      labelColor: 'text-[#115e59]',
      icon: 'fa-solid fa-cart-shopping',
      cardBg: 'bg-gradient-to-b from-[#ccfbf1] to-[#a7f3e4] border-[#5eead4]',
      iconBg: 'bg-[#0f766e] text-white shadow-xs',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-2.5 min-[375px]:grid-cols-4 sm:gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-[18px] border p-2.5 shadow-[0_4px_12px_rgba(15,23,42,0.06)] sm:p-3.5 ${card.cardBg}`}
        >
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-xl sm:h-9 sm:w-9 ${card.iconBg}`}
          >
            <i className={`${card.icon} text-sm sm:text-base`} aria-hidden="true" />
          </div>

          <p className={`mt-2 truncate text-[10.5px] font-bold sm:text-xs ${card.labelColor}`}>
            {card.label}
          </p>
          <p className="mt-0.5 truncate text-[15px] font-extrabold leading-tight text-slate-900 sm:text-lg">
            {card.value}
          </p>
          <p
            className={`mt-0.5 flex items-center gap-0.5 truncate text-[9.5px] font-bold sm:text-[11px] ${card.metaColor}`}
          >
            {card.metaArrow && <span className="text-[8px]">{card.metaArrow}</span>}
            <span className="truncate">{card.meta}</span>
          </p>
        </div>
      ))}
    </div>
  )
}
