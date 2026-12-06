import { computed, inject, Injectable } from '@angular/core';
import { CategorySalesShare, KpiMetric, RevenueDataPoint } from '../interfaces';
import { AuthService } from './auth.service';
import { OrderService } from './order.service';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class AdminAnalyticsService {
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly authService = inject(AuthService);

  readonly kpis = computed<KpiMetric[]>(() => {
    const orders = this.orderService.orders();
    const validOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = validOrders.length ? totalRevenue / validOrders.length : 0;
    const customerCount = this.authService.customers().length;
    const activeProducts = this.productService.activeProducts().length;

    return [
      {
        id: 'revenue',
        label: 'Total Revenue',
        value: `$${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        rawValue: totalRevenue,
        changePercent: 18.4,
        trend: 'up',
        subtitle: 'vs. last 30 days',
      },
      {
        id: 'orders',
        label: 'Total Orders',
        value: `${orders.length}`,
        rawValue: orders.length,
        changePercent: 12.1,
        trend: 'up',
        subtitle: `${orders.filter((o) => o.status === 'pending' || o.status === 'processing').length} awaiting fulfillment`,
      },
      {
        id: 'aov',
        label: 'Avg. Order Value',
        value: `$${avgOrderValue.toFixed(2)}`,
        rawValue: avgOrderValue,
        changePercent: 5.8,
        trend: 'up',
        subtitle: `${activeProducts} active SKUs`,
      },
      {
        id: 'customers',
        label: 'Active Customers',
        value: `${customerCount}`,
        rawValue: customerCount,
        changePercent: 9.2,
        trend: 'up',
        subtitle: '4.8% conversion rate',
      },
    ];
  });

  readonly monthlyRevenueSeries: RevenueDataPoint[] = [
    { label: 'Jul', revenue: 18400, orders: 42 },
    { label: 'Aug', revenue: 22150, orders: 51 },
    { label: 'Sep', revenue: 20800, orders: 47 },
    { label: 'Oct', revenue: 27900, orders: 63 },
    { label: 'Nov', revenue: 36400, orders: 82 },
    { label: 'Dec', revenue: 42850, orders: 96 },
  ];

  readonly categoryShare: CategorySalesShare[] = [
    { categoryName: 'Computing & Tech', revenue: 19400, percentage: 44, colorClass: 'bg-indigo-600' },
    { categoryName: 'Audio & Sound', revenue: 9850, percentage: 23, colorClass: 'bg-cyan-500' },
    { categoryName: 'Smart Wearables', revenue: 5600, percentage: 13, colorClass: 'bg-violet-500' },
    { categoryName: 'Home & Living', revenue: 4700, percentage: 11, colorClass: 'bg-amber-500' },
    { categoryName: 'Fashion & Carry', revenue: 3900, percentage: 9, colorClass: 'bg-emerald-500' },
  ];

  readonly topProducts = computed(() =>
    [...this.productService.products()]
      .sort((a, b) => b.reviewCount * b.price - a.reviewCount * a.price)
      .slice(0, 5)
  );
}
