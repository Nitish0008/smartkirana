export const SALES_TREND_DATA = {
  '7d': {
    label: '7 Days',
    subtitle: 'Revenue & Profit (Last 7 Days)',
    maxVal: 20000,
    ticks: ['20K', '15K', '10K', '5K', '0'],
    points: [
      { label: 'Mon', sales: 10200, profit: 2400 },
      { label: 'Tue', sales: 12600, profit: 4400 },
      { label: 'Wed', sales: 10100, profit: 2400 },
      { label: 'Thu', sales: 15200, profit: 5600 },
      { label: 'Fri', sales: 16500, profit: 4800 },
      { label: 'Sat', sales: 19600, profit: 6900 },
      { label: 'Sun', sales: 14600, profit: 4820 },
    ],
  },
  '30d': {
    label: '30 Days',
    subtitle: 'Revenue & Profit (Last 30 Days)',
    maxVal: 120000,
    ticks: ['120K', '90K', '60K', '30K', '0'],
    points: [
      { label: 'W1', sales: 82000, profit: 21400 },
      { label: 'W2', sales: 96500, profit: 26200 },
      { label: 'W3', sales: 88400, profit: 23800 },
      { label: 'W4', sales: 112600, profit: 31500 },
    ],
  },
  month: {
    label: 'This Month',
    subtitle: 'Revenue & Profit (Monthly Trend)',
    maxVal: 450000,
    ticks: ['450K', '300K', '150K', '75K', '0'],
    points: [
      { label: 'Jul', sales: 280000, profit: 72000 },
      { label: 'Aug', sales: 312000, profit: 81000 },
      { label: 'Sep', sales: 295000, profit: 76000 },
      { label: 'Oct', sales: 368000, profit: 96000 },
      { label: 'Nov', sales: 394000, profit: 103000 },
      { label: 'Dec', sales: 426800, profit: 112400 },
    ],
  },
}

export const TODAY_OVERVIEW = {
  totalSales: 18450,
  salesTrend: '+12.4%',
  profit: 4820,
  profitTrend: '+9.1%',
  billsCount: 34,
  billsDelta: '+6 today',
  customerDue: 6250,
  dueCustomers: 5,
  totalProducts: 248,
  lowStockCount: 14,
  purchases: 4200,
  purchasesNote: 'This month',
}

export const INVENTORY_DONUT = {
  total: 248,
  inStock: 234,
  lowStock: 11,
  outOfStock: 3,
}

export const PAYMENT_COLLECTION = {
  periodLabel: 'Today',
  total: 18450,
  items: [
    {
      id: 'upi',
      label: 'UPI QR',
      amount: 8450,
      pct: 46,
      icon: 'fa-solid fa-arrow-trend-up',
      iconBg: 'bg-[#e5f6e8] text-[#0e7a28]',
    },
    {
      id: 'cash',
      label: 'Cash',
      amount: 7800,
      pct: 42,
      icon: 'fa-solid fa-wallet',
      iconBg: 'bg-[#e5f2ff] text-[#2563eb]',
    },
    {
      id: 'credit',
      label: 'Credit',
      amount: 2200,
      pct: 12,
      icon: 'fa-solid fa-credit-card',
      iconBg: 'bg-[#fff2e0] text-[#ea580c]',
    },
  ],
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}
