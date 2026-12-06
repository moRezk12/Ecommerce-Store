import { computed, inject, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { Product } from '../interfaces';
import { ProductService } from './product.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastService);

  private readonly _productIds = signal<string[]>(this.loadWishlist());

  readonly productIds = this._productIds.asReadonly();
  readonly count = computed(() => this._productIds().length);
  readonly items = computed<Product[]>(() =>
    this._productIds()
      .map((id) => this.productService.getById(id))
      .filter((p): p is Product => Boolean(p))
  );

  isInWishlist(productId: string): boolean {
    return this._productIds().includes(productId);
  }

  toggle(product: Product): boolean {
    if (this.isInWishlist(product.id)) {
      this.remove(product.id);
      this.toastService.info('Removed from Wishlist', product.name);
      return false;
    }
    this._productIds.update((ids) => [product.id, ...ids]);
    this.persist();
    this.toastService.success('Saved to Wishlist', product.name);
    return true;
  }

  remove(productId: string): void {
    this._productIds.update((ids) => ids.filter((id) => id !== productId));
    this.persist();
  }

  clear(): void {
    this._productIds.set([]);
    this.persist();
  }

  private loadWishlist(): string[] {
    if (typeof localStorage === 'undefined') return ['prod-1', 'prod-6'];
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.wishlist);
      return raw ? (JSON.parse(raw) as string[]) : ['prod-1', 'prod-6'];
    } catch {
      return ['prod-1', 'prod-6'];
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.wishlist, JSON.stringify(this._productIds()));
  }
}
