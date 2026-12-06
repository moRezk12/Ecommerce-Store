import { Routes } from '@angular/router';

export const CATALOG_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    title: 'Shop Catalog — NOVA',
  },
  {
    path: 'product/:slug',
    loadComponent: () =>
      import('./pages/product-detail/product-detail').then((m) => m.ProductDetail),
    title: 'Product Details — NOVA',
  },
  {
    path: 'compare',
    loadComponent: () => import('./pages/compare/compare').then((m) => m.Compare),
    title: 'Compare Products — NOVA',
  },
];
