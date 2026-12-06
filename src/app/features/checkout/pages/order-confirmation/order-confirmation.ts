import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../../../core/services';

@Component({
  selector: 'app-order-confirmation',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './order-confirmation.html',
  styleUrl: './order-confirmation.css',
})
export class OrderConfirmation {
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly orderNumber = signal('');
  protected readonly order = computed(() =>
    this.orderService.getByOrderNumber(this.orderNumber())
  );

  constructor() {
    const sub = this.route.paramMap.subscribe((params) => {
      this.orderNumber.set(params.get('orderNumber') ?? '');
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }
}
