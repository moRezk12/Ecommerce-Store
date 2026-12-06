import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-login',
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly email = signal('alex.morgan@novastore.com');
  protected readonly password = signal('demo-password');
  protected readonly error = signal('');

  submit(): void {
    const res = this.authService.login({
      email: this.email(),
      password: this.password(),
    });
    if (!res.success) {
      this.error.set(res.message ?? 'Invalid credentials');
      return;
    }
    this.error.set('');
    this.toastService.success('Signed In', res.message);
    this.redirectAfterLogin(res.data.user.role);
  }

  loginDemoCustomer(): void {
    const res = this.authService.loginAsDemoCustomer();
    if (res.success) {
      this.toastService.success('Demo Customer Signed In', 'Welcome back, Alex Morgan!');
      this.redirectAfterLogin('customer');
    }
  }

  loginDemoAdmin(): void {
    const res = this.authService.loginAsDemoAdmin();
    if (res.success) {
      this.toastService.success('Admin Studio Unlocked', 'Signed in as Sarah Anderson (Admin).');
      this.redirectAfterLogin('admin');
    }
  }

  private redirectAfterLogin(role: 'customer' | 'admin'): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
      return;
    }
    this.router.navigate([role === 'admin' ? '/admin' : '/account']);
  }
}
