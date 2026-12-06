import { Address } from './user.interface';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentMethodType = 'card' | 'cod' | 'wallet';

export type ShippingMethodId = 'standard' | 'express' | 'same_day';

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  description: string;
  estimatedDays: string;
  price: number;
  freeOverThreshold?: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  productThumbnail: string;
  sku: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp?: string;
  completed: boolean;
  current: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  shippingAddress: Address;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethodType;
  paymentLast4?: string;
  couponCode?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  trackingNumber: string;
  notes?: string;
  timeline: OrderTimelineStep[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderDto {
  shippingAddress: Address;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethodType;
  paymentLast4?: string;
  notes?: string;
}
