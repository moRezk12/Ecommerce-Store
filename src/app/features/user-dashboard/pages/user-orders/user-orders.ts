import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order, OrderStatus } from '../../../../core/interfaces';
import { CartService, OrderService, ProductService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-user-orders',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './user-orders.html',
  styleUrl: './user-orders.css',
})
export class UserOrders {
  protected readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly toastService = inject(ToastService);

  protected readonly statusFilter = signal<'all' | OrderStatus>('all');
  protected readonly expandedOrderId = signal<string | null>(null);

  protected readonly filteredOrders = computed(() => {
    const all = this.orderService.currentUserOrders();
    const filter = this.statusFilter();
    return filter === 'all' ? all : all.filter((o) => o.status === filter);
  });

  toggleExpand(orderId: string): void {
    this.expandedOrderId.update((curr) => (curr === orderId ? null : orderId));
  }

  reorder(order: Order): void {
    for (const item of order.items) {
      const prod = this.productService.getById(item.productId);
      if (prod) {
        this.cartService.addItem(prod, item.quantity, prod.variants[0]);
      }
    }
    this.cartService.openDrawer();
  }

  cancelOrder(orderId: string): void {
    this.orderService.cancelOrder(orderId);
    this.toastService.info('Order Cancelled', 'Your order has been cancelled.');
  }
}
