import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services';

@Component({
  selector: 'app-cart-drawer',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.css',
})
export class CartDrawer {
  protected readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  protected readonly promoInput = signal('');
  protected readonly promoMessage = signal<{ text: string; ok: boolean } | null>(null);

  protected readonly freeShippingProgress = computed(() => {
    const summary = this.cartService.summary();
    if (summary.freeShippingThreshold <= 0) return 100;
    return Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100));
  });

  applyPromo(): void {
    const res = this.cartService.applyCoupon(this.promoInput());
    this.promoMessage.set({ text: res.message, ok: res.success });
    if (res.success) {
      this.promoInput.set('');
    }
  }

  goToCart(): void {
    this.cartService.closeDrawer();
    this.router.navigate(['/cart']);
  }

  goToCheckout(): void {
    this.cartService.closeDrawer();
    this.router.navigate(['/checkout']);
  }

  browseShop(): void {
    this.cartService.closeDrawer();
    this.router.navigate(['/shop']);
  }
}
