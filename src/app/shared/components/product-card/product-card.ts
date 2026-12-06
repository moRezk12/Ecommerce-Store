import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/interfaces';
import {
  CartService,
  CompareService,
  ProductService,
  WishlistService,
} from '../../../core/services';
import { RatingStars } from '../rating-stars/rating-stars';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CurrencyPipe, RatingStars],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  protected readonly cartService = inject(CartService);
  protected readonly wishlistService = inject(WishlistService);
  protected readonly compareService = inject(CompareService);
  protected readonly productService = inject(ProductService);

  readonly product = input.required<Product>();
  readonly layout = input<'grid' | 'list'>('grid');

  readonly isWishlisted = computed(() =>
    this.wishlistService.isInWishlist(this.product().id)
  );
  readonly isComparing = computed(() =>
    this.compareService.isComparing(this.product().id)
  );
  readonly isLowStock = computed(
    () =>
      this.product().stock > 0 &&
      this.product().stock <= this.product().lowStockThreshold
  );

  addToCart(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const p = this.product();
    if (p.stock <= 0) return;
    this.cartService.addItem(p, 1, p.variants[0]);
  }

  toggleWishlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.wishlistService.toggle(this.product());
  }

  toggleCompare(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.compareService.toggle(this.product());
  }

  openQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.productService.openQuickView(this.product());
  }
}
