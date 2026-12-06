import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService, OrderService, WishlistService } from '../../../../core/services';

@Component({
  selector: 'app-user-overview',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './user-overview.html',
  styleUrl: './user-overview.css',
})
export class UserOverview {
  protected readonly authService = inject(AuthService);
  protected readonly orderService = inject(OrderService);
  protected readonly wishlistService = inject(WishlistService);

  protected readonly recentOrders = computed(() =>
    this.orderService.currentUserOrders().slice(0, 3)
  );
}
