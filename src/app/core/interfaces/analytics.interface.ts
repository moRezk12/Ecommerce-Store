export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  rawValue: number;
  changePercent: number;
  trend: 'up' | 'down' | 'neutral';
  subtitle: string;
}

export interface RevenueDataPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface CategorySalesShare {
  categoryName: string;
  revenue: number;
  percentage: number;
  colorClass: string;
}

export interface StoreSettings {
  storeName: string;
  storeTagline: string;
  supportEmail: string;
  supportPhone: string;
  currencyCode: string;
  currencySymbol: string;
  taxRatePercent: number;
  freeShippingThreshold: number;
  maintenanceMode: boolean;
  allowGuestCheckout: boolean;
  announcementText: string;
  announcementEnabled: boolean;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  durationMs?: number;
}
