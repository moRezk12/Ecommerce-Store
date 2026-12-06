import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Address, PaymentMethodType, ShippingMethod } from '../../../../core/interfaces';
import {
  AuthService,
  CartService,
  OrderService,
  StoreSettingsService,
  ToastService,
} from '../../../../core/services';

@Component({
  selector: 'app-checkout-page',
  imports: [RouterLink, CurrencyPipe, FormsModule],
  templateUrl: './checkout-page.html',
  styleUrl: './checkout-page.css',
})
export class CheckoutPage {
  protected readonly cartService = inject(CartService);
  protected readonly orderService = inject(OrderService);
  protected readonly authService = inject(AuthService);
  protected readonly settingsService = inject(StoreSettingsService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly step = signal<1 | 2 | 3>(1);

  // Address form
  protected readonly fullName = signal(this.authService.currentUser()?.fullName ?? '');
  protected readonly phone = signal(this.authService.currentUser()?.phone ?? '');
  protected readonly street = signal(
    this.authService.currentUser()?.addresses.find((a) => a.isDefault)?.street ?? ''
  );
  protected readonly city = signal(
    this.authService.currentUser()?.addresses.find((a) => a.isDefault)?.city ?? ''
  );
  protected readonly state = signal(
    this.authService.currentUser()?.addresses.find((a) => a.isDefault)?.state ?? ''
  );
  protected readonly postalCode = signal(
    this.authService.currentUser()?.addresses.find((a) => a.isDefault)?.postalCode ?? ''
  );
  protected readonly country = signal(
    this.authService.currentUser()?.addresses.find((a) => a.isDefault)?.country ?? 'United States'
  );

  // Delivery & Payment
  protected readonly selectedShipping = signal<ShippingMethod>(this.orderService.shippingMethods[0]);
  protected readonly paymentMethod = signal<PaymentMethodType>('card');
  protected readonly cardNumber = signal('4532 •••• •••• 4242');
  protected readonly cardExpiry = signal('09/29');
  protected readonly cardCvc = signal('842');
  protected readonly orderNotes = signal('');

  protected readonly computedShippingFee = computed(() => {
    const method = this.selectedShipping();
    const summary = this.cartService.summary();
    const threshold = this.settingsService.settings().freeShippingThreshold;
    if (
      (method.freeOverThreshold && summary.subtotal >= threshold) ||
      summary.appliedCoupon?.type === 'free_shipping'
    ) {
      return 0;
    }
    return method.price;
  });

  protected readonly finalTotal = computed(() => {
    const s = this.cartService.summary();
    const taxable = Math.max(0, s.subtotal - s.discount);
    return Number((taxable + this.computedShippingFee() + s.tax).toFixed(2));
  });

  selectSavedAddress(addr: Address): void {
    this.fullName.set(addr.fullName);
    this.phone.set(addr.phone);
    this.street.set(addr.street);
    this.city.set(addr.city);
    this.state.set(addr.state);
    this.postalCode.set(addr.postalCode);
    this.country.set(addr.country);
  }

  nextToPayment(): void {
    if (!this.fullName().trim() || !this.street().trim() || !this.city().trim()) {
      this.toastService.error('Incomplete Address', 'Please fill in your name, street, and city.');
      return;
    }
    this.step.set(2);
  }

  nextToReview(): void {
    this.step.set(3);
  }

  placeOrder(): void {
    if (this.cartService.items().length === 0) {
      this.toastService.error('Cart Empty', 'Add items to your cart before checking out.');
      return;
    }

    const address: Address = {
      id: `ship-${Date.now()}`,
      label: 'Shipping',
      fullName: this.fullName().trim(),
      phone: this.phone().trim(),
      street: this.street().trim(),
      city: this.city().trim(),
      state: this.state().trim(),
      postalCode: this.postalCode().trim(),
      country: this.country().trim(),
      isDefault: false,
    };

    const order = this.orderService.placeOrder({
      shippingAddress: address,
      shippingMethod: this.selectedShipping(),
      paymentMethod: this.paymentMethod(),
      paymentLast4: this.paymentMethod() === 'card' ? this.cardNumber().slice(-4) : undefined,
      notes: this.orderNotes().trim() || undefined,
    });

    this.toastService.success('Order Confirmed!', `Order #${order.orderNumber} placed.`);
    this.router.navigate(['/checkout/confirmation', order.orderNumber]);
  }
}
