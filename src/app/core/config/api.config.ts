/**
 * Central API & storage configuration.
 * When connecting a real backend, update `baseUrl` and switch service
 * implementations from mock data to HttpClient requests targeting `endpoints`.
 */
export const API_CONFIG = {
  baseUrl: 'http://localhost:8080/api/v1',
  useMockData: true,
  endpoints: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      profile: '/auth/me',
      refresh: '/auth/refresh',
    },
    products: '/products',
    categories: '/categories',
    brands: '/brands',
    cart: '/cart',
    orders: '/orders',
    coupons: '/coupons',
    wishlist: '/wishlist',
    reviews: '/reviews',
    customers: '/admin/customers',
    analytics: '/admin/analytics',
    settings: '/admin/settings',
  },
  storageKeys: {
    auth: 'nova_store_auth_user',
    cart: 'nova_store_cart',
    coupon: 'nova_store_active_coupon',
    wishlist: 'nova_store_wishlist',
    compare: 'nova_store_compare',
    orders: 'nova_store_orders',
    products: 'nova_store_products',
    categories: 'nova_store_categories',
    coupons: 'nova_store_coupons',
    customers: 'nova_store_customers',
    settings: 'nova_store_settings',
  },
} as const;
