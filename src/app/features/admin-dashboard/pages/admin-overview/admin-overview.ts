import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AdminAnalyticsService,
  OrderService,
  ProductService,
} from '../../../../core/services';

@Component({
  selector: 'app-admin-overview',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './admin-overview.html',
  styleUrl: './admin-overview.css',
})
export class AdminOverview {
  protected readonly analytics = inject(AdminAnalyticsService);
  protected readonly orderService = inject(OrderService);
  protected readonly productService = inject(ProductService);

  protected readonly maxRevenue = computed(() =>
    Math.max(...this.analytics.monthlyRevenueSeries.map((d) => d.revenue), 1)
  );
  protected readonly recentOrders = computed(() =>
    this.orderService.orders().slice(0, 5)
  );
}
