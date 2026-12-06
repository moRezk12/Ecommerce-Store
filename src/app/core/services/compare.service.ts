import { computed, inject, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { Product } from '../interfaces';
import { ProductService } from './product.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CompareService {
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastService);

  private readonly _productIds = signal<string[]>(this.loadCompare());
  readonly maxItems = 4;

  readonly productIds = this._productIds.asReadonly();
  readonly count = computed(() => this._productIds().length);
  readonly items = computed<Product[]>(() =>
    this._productIds()
      .map((id) => this.productService.getById(id))
      .filter((p): p is Product => Boolean(p))
  );

  isComparing(productId: string): boolean {
    return this._productIds().includes(productId);
  }

  toggle(product: Product): void {
    if (this.isComparing(product.id)) {
      this.remove(product.id);
      this.toastService.info('Removed from Compare', product.name);
      return;
    }

    if (this._productIds().length >= this.maxItems) {
      this.toastService.warning(
        'Compare Limit Reached',
        `You can compare up to ${this.maxItems} products at once.`
      );
      return;
    }

    this._productIds.update((ids) => [...ids, product.id]);
    this.persist();
    this.toastService.success('Added to Compare', product.name);
  }

  remove(productId: string): void {
    this._productIds.update((ids) => ids.filter((id) => id !== productId));
    this.persist();
  }

  clear(): void {
    this._productIds.set([]);
    this.persist();
  }

  private loadCompare(): string[] {
    if (typeof localStorage === 'undefined') return ['prod-1', 'prod-3'];
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.compare);
      return raw ? (JSON.parse(raw) as string[]) : ['prod-1', 'prod-3'];
    } catch {
      return ['prod-1', 'prod-3'];
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.compare, JSON.stringify(this._productIds()));
  }
}
