import { Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { MOCK_COUPONS } from '../data/mock-data';
import { Coupon, CreateCouponDto } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class CouponService {
  private readonly _coupons = signal<Coupon[]>(this.loadCoupons());
  readonly coupons = this._coupons.asReadonly();

  validateCoupon(code: string, subtotal: number): { valid: boolean; coupon?: Coupon; error?: string } {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, error: 'Please enter a promo code.' };
    }

    const coupon = this._coupons().find((c) => c.code.toUpperCase() === normalized);
    if (!coupon) {
      return { valid: false, error: `Promo code "${normalized}" is invalid.` };
    }

    if (!coupon.isActive) {
      return { valid: false, error: 'This promo code is currently inactive.' };
    }

    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      return { valid: false, error: 'This promo code has expired.' };
    }

    if (coupon.usageCount >= coupon.usageLimit) {
      return { valid: false, error: 'This promo code has reached its usage limit.' };
    }

    if (subtotal < coupon.minOrderAmount) {
      return {
        valid: false,
        error: `Minimum order of $${coupon.minOrderAmount} required for ${coupon.code}.`,
      };
    }

    return { valid: true, coupon };
  }

  calculateDiscount(coupon: Coupon | null, subtotal: number): number {
    if (!coupon || subtotal < coupon.minOrderAmount) return 0;

    if (coupon.type === 'fixed') {
      return Math.min(coupon.value, subtotal);
    }

    if (coupon.type === 'percentage') {
      const raw = (subtotal * coupon.value) / 100;
      const capped = coupon.maxDiscountAmount ? Math.min(raw, coupon.maxDiscountAmount) : raw;
      return Number(capped.toFixed(2));
    }

    return 0;
  }

  createCoupon(dto: CreateCouponDto): Coupon {
    const created: Coupon = {
      ...dto,
      id: `cpn-${Date.now()}`,
      code: dto.code.trim().toUpperCase(),
      usageCount: 0,
    };
    this._coupons.update((list) => [created, ...list]);
    this.persist();
    return created;
  }

  toggleCoupon(id: string): void {
    this._coupons.update((list) =>
      list.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
    this.persist();
  }

  deleteCoupon(id: string): void {
    this._coupons.update((list) => list.filter((c) => c.id !== id));
    this.persist();
  }

  incrementUsage(code: string): void {
    this._coupons.update((list) =>
      list.map((c) =>
        c.code.toUpperCase() === code.toUpperCase()
          ? { ...c, usageCount: c.usageCount + 1 }
          : c
      )
    );
    this.persist();
  }

  private loadCoupons(): Coupon[] {
    if (typeof localStorage === 'undefined') return structuredClone(MOCK_COUPONS);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.coupons);
      if (raw) return JSON.parse(raw) as Coupon[];
    } catch {
      // Ignore corrupt storage
    }
    return structuredClone(MOCK_COUPONS);
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.coupons, JSON.stringify(this._coupons()));
  }
}
