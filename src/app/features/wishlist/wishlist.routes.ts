import { Routes } from '@angular/router';

export const WISHLIST_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/wishlist-page/wishlist-page').then((m) => m.WishlistPage),
    title: 'Saved Wishlist — NOVA',
  },
];
