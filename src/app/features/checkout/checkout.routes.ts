import { Routes } from '@angular/router';

export const CHECKOUT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/checkout-page/checkout-page').then((m) => m.CheckoutPage),
    title: 'Checkout — NOVA',
  },
  {
    path: 'confirmation/:orderNumber',
    loadComponent: () =>
      import('./pages/order-confirmation/order-confirmation').then(
        (m) => m.OrderConfirmation
      ),
    title: 'Order Confirmed — NOVA',
  },
];
