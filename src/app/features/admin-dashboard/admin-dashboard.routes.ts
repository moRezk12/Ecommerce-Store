import { Routes } from '@angular/router';

export const ADMIN_DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin-overview/admin-overview').then((m) => m.AdminOverview),
        title: 'Admin Overview — NOVA Studio',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/admin-products/admin-products').then((m) => m.AdminProducts),
        title: 'Manage Products — NOVA Studio',
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./pages/admin-orders/admin-orders').then((m) => m.AdminOrders),
        title: 'Manage Orders — NOVA Studio',
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/admin-categories/admin-categories').then(
            (m) => m.AdminCategories
          ),
        title: 'Manage Categories — NOVA Studio',
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./pages/admin-customers/admin-customers').then((m) => m.AdminCustomers),
        title: 'Manage Customers — NOVA Studio',
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('./pages/admin-coupons/admin-coupons').then((m) => m.AdminCoupons),
        title: 'Manage Coupons — NOVA Studio',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/admin-settings/admin-settings').then((m) => m.AdminSettings),
        title: 'Store Settings — NOVA Studio',
      },
    ],
  },
];
