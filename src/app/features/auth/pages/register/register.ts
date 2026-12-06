import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-register',
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly fullName = signal('');
  protected readonly email = signal('');
  protected readonly phone = signal('');
  protected readonly password = signal('');
  protected readonly error = signal('');

  submit(): void {
    if (!this.fullName().trim() || !this.email().trim() || !this.password().trim()) {
      this.error.set('Please complete all required fields.');
      return;
    }

    const res = this.authService.register({
      fullName: this.fullName(),
      email: this.email(),
      phone: this.phone(),
      password: this.password(),
    });

    if (!res.success) {
      this.error.set(res.message ?? 'Could not create account.');
      return;
    }

    this.toastService.success('Account Created', res.message);
    this.router.navigate(['/account']);
  }
}
