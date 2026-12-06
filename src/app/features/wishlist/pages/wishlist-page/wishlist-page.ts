import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService, WishlistService } from '../../../../core/services';
import { RatingStars } from '../../../../shared/components/rating-stars/rating-stars';

@Component({
  selector: 'app-wishlist-page',
  imports: [RouterLink, CurrencyPipe, RatingStars],
  templateUrl: './wishlist-page.html',
  styleUrl: './wishlist-page.css',
})
export class WishlistPage {
  protected readonly wishlistService = inject(WishlistService);
  protected readonly cartService = inject(CartService);

  moveToCart(productId: string): void {
    const product = this.wishlistService.items().find((p) => p.id === productId);
    if (!product) return;
    this.cartService.addItem(product, 1, product.variants[0]);
    this.wishlistService.remove(product.id);
  }
}
