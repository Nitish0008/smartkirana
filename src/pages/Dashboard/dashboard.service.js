import {
  INVENTORY_DONUT,
  PAYMENT_COLLECTION,
  SALES_TREND_DATA,
  TODAY_OVERVIEW,
} from '../../data/dashboardMockData'

/**
 * Dashboard data service (uses mock data for MVP frontend;
 * swap with apiRequest('/dashboard/summary') when Spring Boot API is live).
 */
export function getDashboardSummary() {
  return {
    overview: TODAY_OVERVIEW,
    inventory: INVENTORY_DONUT,
    paymentCollection: PAYMENT_COLLECTION,
    salesTrend: SALES_TREND_DATA,
  }
}
