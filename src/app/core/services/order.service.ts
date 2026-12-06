import { computed, inject, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { buildOrderTimeline, MOCK_ORDERS, MOCK_SHIPPING_METHODS } from '../data/mock-data';
import { CreateOrderDto, Order, OrderItem, OrderStatus, ShippingMethod } from '../interfaces';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { CouponService } from './coupon.service';
import { ProductService } from './product.service';
import { StoreSettingsService } from './store-settings.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly couponService = inject(CouponService);
  private readonly productService = inject(ProductService);
  private readonly settingsService = inject(StoreSettingsService);

  private readonly _orders = signal<Order[]>(this.loadOrders());
  readonly orders = this._orders.asReadonly();
  readonly shippingMethods: ShippingMethod[] = MOCK_SHIPPING_METHODS;

  readonly currentUserOrders = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return this._orders()
      .filter((o) => o.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  getById(orderId: string): Order | undefined {
    return this._orders().find((o) => o.id === orderId);
  }

  getByOrderNumber(orderNumber: string): Order | undefined {
    return this._orders().find((o) => o.orderNumber === orderNumber);
  }

  /**
   * Place a new order from the active cart.
   * TODO: Replace with HttpClient.post<ApiResponse<Order>>(API_CONFIG.baseUrl + API_CONFIG.endpoints.orders, dto)
   */
  placeOrder(dto: CreateOrderDto): Order {
    const cartItems = this.cartService.items();
    const summary = this.cartService.summary();
    const settings = this.settingsService.settings();
    const currentUser = this.authService.currentUser();

    const orderItems: OrderItem[] = cartItems.map((ci) => ({
      productId: ci.productId,
      productName: ci.product.name,
      productSlug: ci.product.slug,
      productThumbnail: ci.product.thumbnail,
      sku: ci.variant?.sku ?? ci.product.sku,
      variantLabel: ci.variant
        ? [ci.variant.colorName, ci.variant.size].filter(Boolean).join(' • ')
        : undefined,
      quantity: ci.quantity,
      unitPrice: ci.unitPrice,
      totalPrice: ci.subtotal,
    }));

    const shippingFee =
      dto.shippingMethod.freeOverThreshold &&
      summary.subtotal >= settings.freeShippingThreshold
        ? 0
        : summary.appliedCoupon?.type === 'free_shipping'
        ? 0
        : dto.shippingMethod.price;

    const taxable = Math.max(0, summary.subtotal - summary.discount);
    const tax = Number(((taxable * settings.taxRatePercent) / 100).toFixed(2));
    const total = Number((taxable + shippingFee + tax).toFixed(2));
    const now = new Date().toISOString();

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `NV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser?.id ?? 'guest',
      customerName: currentUser?.fullName ?? dto.shippingAddress.fullName,
      customerEmail: currentUser?.email ?? 'guest@novastore.com',
      items: orderItems,
      shippingAddress: dto.shippingAddress,
      shippingMethod: dto.shippingMethod,
      paymentMethod: dto.paymentMethod,
      paymentLast4: dto.paymentLast4,
      couponCode: summary.appliedCoupon?.code,
      subtotal: summary.subtotal,
      discount: summary.discount,
      shippingFee,
      tax,
      total,
      status: 'confirmed',
      trackingNumber: `1Z999AA${Math.floor(10000000000 + Math.random() * 89999999999)}`,
      notes: dto.notes,
      timeline: buildOrderTimeline('confirmed', now),
      createdAt: now,
      updatedAt: now,
    };

    // Update stock and coupon usage
    for (const item of cartItems) {
      this.productService.decrementStock(item.productId, item.quantity);
    }
    if (summary.appliedCoupon) {
      this.couponService.incrementUsage(summary.appliedCoupon.code);
    }
    if (currentUser) {
      this.authService.recordUserOrderStats(currentUser.id, total);
    }

    this._orders.update((list) => [order, ...list]);
    this.persist();
    this.cartService.clearCart();

    return order;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): void {
    const now = new Date().toISOString();
    this._orders.update((list) =>
      list.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              timeline: buildOrderTimeline(status, o.createdAt),
              updatedAt: now,
            }
          : o
      )
    );
    this.persist();
  }

  cancelOrder(orderId: string): void {
    this.updateOrderStatus(orderId, 'cancelled');
  }

  private loadOrders(): Order[] {
    if (typeof localStorage === 'undefined') return structuredClone(MOCK_ORDERS);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.orders);
      if (raw) return JSON.parse(raw) as Order[];
    } catch {
      // Ignore corrupt storage
    }
    return structuredClone(MOCK_ORDERS);
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.orders, JSON.stringify(this._orders()));
  }
}
