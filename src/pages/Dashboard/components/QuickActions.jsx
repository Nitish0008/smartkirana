const ACTIONS = [
  {
    id: 'new-bill',
    label: 'New Bill',
    subtitle: 'Create sales bill',
    icon: 'fa-solid fa-file-circle-plus',
    cardBg: 'bg-[#ebf7ed] border-[#d7eedb]',
    iconColor: 'text-[#0b7a2a]',
  },
  {
    id: 'upi-qr',
    label: 'UPI QR',
    subtitle: 'Receive payment',
    icon: 'fa-solid fa-qrcode',
    cardBg: 'bg-[#eef5ff] border-[#d9e8ff]',
    iconColor: 'text-[#0284c7]',
  },
  {
    id: 'add-product',
    label: 'Add Item',
    subtitle: 'Add new product',
    icon: 'fa-solid fa-cube',
    cardBg: 'bg-[#f4f0ff] border-[#e6dfff]',
    iconColor: 'text-[#7c3aed]',
  },
  {
    id: 'stock-in',
    label: 'Stock In',
    subtitle: 'Update inventory',
    icon: 'fa-solid fa-box-open',
    cardBg: 'bg-[#fff6e8] border-[#f9e5c6]',
    iconColor: 'text-[#ea7a12]',
  },
  {
    id: 'customers',
    label: 'Customers',
    subtitle: 'Manage customers',
    icon: 'fa-solid fa-user-group',
    cardBg: 'bg-[#fdf0f5] border-[#f8dce7]',
    iconColor: 'text-[#e11d60]',
  },
  {
    id: 'reports',
    label: 'Reports',
    subtitle: 'Sales, profit & more',
    icon: 'fa-solid fa-chart-column',
    cardBg: 'bg-[#eaf8f1] border-[#d2eee0]',
    iconColor: 'text-[#0b7a2a]',
  },
]

export function QuickActions({ onAction }) {
  return (
    <section className="rounded-[22px] border border-slate-100 bg-white p-3.5 shadow-[0_6px_20px_rgba(15,23,42,0.04)] sm:p-4">
      <div className="mb-3 flex items-center px-0.5">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-slate-900 sm:text-base">
          <i className="fa-solid fa-bolt text-[15px] text-[#0b7a2a]" aria-hidden="true" />
          <span>Quick Actions</span>
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 lg:grid-cols-6">
        {ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onAction?.(action.id)}
            className={`flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl border px-1.5 py-3 text-center transition hover:brightness-[0.98] active:scale-[0.97] sm:px-2 sm:py-3.5 ${action.cardBg}`}
          >
            <i
              className={`${action.icon} text-[22px] leading-none sm:text-[23px] ${action.iconColor}`}
              aria-hidden="true"
            />
            <span className="mt-2 w-full truncate text-[12px] font-extrabold leading-tight text-slate-900 sm:text-[12.5px]">
              {action.label}
            </span>
            <span className="mt-0.5 w-full truncate text-[9.5px] font-medium leading-tight text-slate-500 sm:text-[10px]">
              {action.subtitle}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
