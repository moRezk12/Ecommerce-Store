import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (authService.isAdmin()) {
    return true;
  }

  if (authService.isAuthenticated()) {
    toastService.warning('Admin Access Only', 'Switch to Demo Admin on the login page to enter Admin Studio.');
    return router.createUrlTree(['/auth/login'], {
      queryParams: { returnUrl: state.url, role: 'admin' },
    });
  }

  toastService.info('Admin Sign In Required', 'Use Demo Admin Sign-In for instant access.');
  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url, role: 'admin' },
  });
};
