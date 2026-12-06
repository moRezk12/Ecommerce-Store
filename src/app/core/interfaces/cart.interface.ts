import { Product, ProductVariant } from './product.interface';

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export type CouponType = 'percentage' | 'fixed' | 'free_shipping';

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  expiresAt: string;
  usageCount: number;
  usageLimit: number;
  isActive: boolean;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  freeShippingThreshold: number;
  remainingForFreeShipping: number;
  appliedCoupon: Coupon | null;
}

export interface CreateCouponDto {
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  expiresAt: string;
  usageLimit: number;
  isActive: boolean;
}
