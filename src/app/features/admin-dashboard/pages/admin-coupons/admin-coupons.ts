import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CouponType } from '../../../../core/interfaces';
import { CouponService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-coupons',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './admin-coupons.html',
  styleUrl: './admin-coupons.css',
})
export class AdminCoupons {
  protected readonly couponService = inject(CouponService);
  private readonly toastService = inject(ToastService);

  protected readonly showAdd = signal(false);
  protected readonly code = signal('');
  protected readonly description = signal('');
  protected readonly type = signal<CouponType>('percentage');
  protected readonly value = signal(15);
  protected readonly minOrderAmount = signal(50);
  protected readonly expiresAt = signal('2027-12-31');
  protected readonly usageLimit = signal(500);

  create(): void {
    if (!this.code().trim()) {
      this.toastService.error('Missing Code', 'Promo code is required.');
      return;
    }

    this.couponService.createCoupon({
      code: this.code(),
      description: this.description() || 'Promotional discount',
      type: this.type(),
      value: Number(this.value()),
      minOrderAmount: Number(this.minOrderAmount()),
      expiresAt: this.expiresAt(),
      usageLimit: Number(this.usageLimit()),
      isActive: true,
    });

    this.code.set('');
    this.description.set('');
    this.showAdd.set(false);
    this.toastService.success('Coupon Created');
  }
}
