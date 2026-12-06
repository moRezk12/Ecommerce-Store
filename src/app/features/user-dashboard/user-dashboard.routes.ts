import { Routes } from '@angular/router';

export const USER_DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/user-layout/user-layout').then((m) => m.UserLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/user-overview/user-overview').then((m) => m.UserOverview),
        title: 'My Account Overview — NOVA',
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./pages/user-orders/user-orders').then((m) => m.UserOrders),
        title: 'My Orders — NOVA',
      },
      {
        path: 'addresses',
        loadComponent: () =>
          import('./pages/user-addresses/user-addresses').then((m) => m.UserAddresses),
        title: 'Saved Addresses — NOVA',
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/user-profile/user-profile').then((m) => m.UserProfile),
        title: 'Profile Settings — NOVA',
      },
    ],
  },
];
