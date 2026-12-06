import { computed, inject, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { CartItem, CartSummary, Coupon, Product, ProductVariant } from '../interfaces';
import { CouponService } from './coupon.service';
import { StoreSettingsService } from './store-settings.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly couponService = inject(CouponService);
  private readonly settingsService = inject(StoreSettingsService);
  private readonly toastService = inject(ToastService);

  private readonly _items = signal<CartItem[]>(this.loadCart());
  private readonly _appliedCoupon = signal<Coupon | null>(this.loadCoupon());
  private readonly _drawerOpen = signal<boolean>(false);

  readonly items = this._items.asReadonly();
  readonly appliedCoupon = this._appliedCoupon.asReadonly();
  readonly drawerOpen = this._drawerOpen.asReadonly();

  readonly itemCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly summary = computed<CartSummary>(() => {
    const settings = this.settingsService.settings();
    const items = this._items();
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
    const coupon = this._appliedCoupon();
    const discount = this.couponService.calculateDiscount(coupon, subtotal);

    const freeThreshold = settings.freeShippingThreshold;
    const isFreeByThreshold = subtotal >= freeThreshold;
    const isFreeByCoupon = coupon?.type === 'free_shipping';
    const shippingFee =
      items.length === 0 || isFreeByThreshold || isFreeByCoupon ? 0 : 12;

    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Number(((taxableAmount * settings.taxRatePercent) / 100).toFixed(2));
    const total = Number((taxableAmount + shippingFee + tax).toFixed(2));
    const remainingForFreeShipping = Math.max(0, Number((freeThreshold - subtotal).toFixed(2)));

    return {
      itemCount,
      subtotal,
      discount,
      shippingFee,
      tax,
      total,
      freeShippingThreshold: freeThreshold,
      remainingForFreeShipping,
      appliedCoupon: coupon,
    };
  });

  openDrawer(): void {
    this._drawerOpen.set(true);
  }

  closeDrawer(): void {
    this._drawerOpen.set(false);
  }

  toggleDrawer(): void {
    this._drawerOpen.update((v) => !v);
  }

  addItem(product: Product, quantity = 1, variant?: ProductVariant): void {
    const selectedVariant = variant ?? product.variants[0];
    const variantKey = selectedVariant ? selectedVariant.id : 'default';
    const itemId = `${product.id}__${variantKey}`;
    const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);

    const existing = this._items().find((i) => i.id === itemId);
    if (existing) {
      const nextQty = existing.quantity + quantity;
      this.updateQuantity(itemId, nextQty);
    } else {
      const newItem: CartItem = {
        id: itemId,
        productId: product.id,
        product,
        variant: selectedVariant,
        quantity,
        unitPrice,
        subtotal: Number((unitPrice * quantity).toFixed(2)),
      };
      this._items.update((list) => [...list, newItem]);
      this.persistCart();
    }

    this.toastService.success('Added to Cart', `${product.name} (${quantity}x)`);
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    this._items.update((list) =>
      list.map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity,
              subtotal: Number((item.unitPrice * quantity).toFixed(2)),
            }
          : item
      )
    );
    this.persistCart();
  }

  removeItem(itemId: string): void {
    this._items.update((list) => list.filter((i) => i.id !== itemId));
    this.persistCart();
  }

  clearCart(): void {
    this._items.set([]);
    this._appliedCoupon.set(null);
    this.persistCart();
    this.persistCoupon();
  }

  applyCoupon(code: string): { success: boolean; message: string } {
    const subtotal = this.summary().subtotal;
    const result = this.couponService.validateCoupon(code, subtotal);

    if (!result.valid || !result.coupon) {
      return { success: false, message: result.error ?? 'Invalid promo code.' };
    }

    this._appliedCoupon.set(result.coupon);
    this.persistCoupon();
    this.toastService.success('Promo Applied', `${result.coupon.code} discount activated.`);
    return { success: true, message: `${result.coupon.code} applied!` };
  }

  removeCoupon(): void {
    this._appliedCoupon.set(null);
    this.persistCoupon();
  }

  private loadCart(): CartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.cart);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }

  private persistCart(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.cart, JSON.stringify(this._items()));
  }

  private loadCoupon(): Coupon | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.coupon);
      return raw ? (JSON.parse(raw) as Coupon) : null;
    } catch {
      return null;
    }
  }

  private persistCoupon(): void {
    if (typeof localStorage === 'undefined') return;
    const coupon = this._appliedCoupon();
    if (coupon) {
      localStorage.setItem(API_CONFIG.storageKeys.coupon, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(API_CONFIG.storageKeys.coupon);
    }
  }
}
