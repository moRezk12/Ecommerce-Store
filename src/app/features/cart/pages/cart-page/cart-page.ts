import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService, WishlistService } from '../../../../core/services';

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, CurrencyPipe, FormsModule],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.css',
})
export class CartPage {
  protected readonly cartService = inject(CartService);
  protected readonly wishlistService = inject(WishlistService);

  protected readonly promoCode = signal('');
  protected readonly promoFeedback = signal<{ text: string; ok: boolean } | null>(null);

  applyPromo(): void {
    const res = this.cartService.applyCoupon(this.promoCode());
    this.promoFeedback.set({ text: res.message, ok: res.success });
    if (res.success) this.promoCode.set('');
  }

  saveForLater(itemId: string): void {
    const item = this.cartService.items().find((i) => i.id === itemId);
    if (!item) return;
    if (!this.wishlistService.isInWishlist(item.product.id)) {
      this.wishlistService.toggle(item.product);
    }
    this.cartService.removeItem(itemId);
  }
}
