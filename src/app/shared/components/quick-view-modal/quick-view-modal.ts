import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ProductVariant } from '../../../core/interfaces';
import { CartService, ProductService, WishlistService } from '../../../core/services';
import { RatingStars } from '../rating-stars/rating-stars';

@Component({
  selector: 'app-quick-view-modal',
  imports: [CurrencyPipe, RatingStars],
  templateUrl: './quick-view-modal.html',
  styleUrl: './quick-view-modal.css',
})
export class QuickViewModal {
  protected readonly productService = inject(ProductService);
  protected readonly cartService = inject(CartService);
  protected readonly wishlistService = inject(WishlistService);
  private readonly router = inject(Router);

  protected readonly selectedVariant = signal<ProductVariant | undefined>(undefined);
  protected readonly quantity = signal(1);

  protected readonly product = this.productService.quickViewProduct;
  protected readonly activePrice = computed(() => {
    const p = this.product();
    if (!p) return 0;
    return p.price + (this.selectedVariant()?.priceDelta ?? 0);
  });

  constructor() {
    effect(() => {
      const p = this.product();
      this.selectedVariant.set(p?.variants[0]);
      this.quantity.set(1);
    });
  }

  addToCart(): void {
    const p = this.product();
    if (!p) return;
    this.cartService.addItem(p, this.quantity(), this.selectedVariant());
    this.productService.closeQuickView();
    this.cartService.openDrawer();
  }

  viewFullDetails(): void {
    const p = this.product();
    if (!p) return;
    this.productService.closeQuickView();
    this.router.navigate(['/shop/product', p.slug]);
  }
}
