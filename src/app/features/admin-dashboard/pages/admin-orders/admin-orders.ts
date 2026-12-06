import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Order, OrderStatus } from '../../../../core/interfaces';
import { OrderService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-orders',
  imports: [CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css',
})
export class AdminOrders {
  protected readonly orderService = inject(OrderService);
  private readonly toastService = inject(ToastService);

  protected readonly statusFilter = signal<'all' | OrderStatus>('all');
  protected readonly selectedOrder = signal<Order | null>(null);

  protected readonly allStatuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded',
  ];

  protected readonly filteredOrders = computed(() => {
    const f = this.statusFilter();
    const list = this.orderService.orders();
    return f === 'all' ? list : list.filter((o) => o.status === f);
  });

  changeStatus(orderId: string, status: OrderStatus): void {
    this.orderService.updateOrderStatus(orderId, status);
    const updated = this.orderService.getById(orderId) ?? null;
    if (this.selectedOrder()?.id === orderId) {
      this.selectedOrder.set(updated);
    }
    this.toastService.success('Order Updated', `Status changed to ${status.replace('_', ' ')}`);
  }
}
