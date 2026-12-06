import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-customers',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './admin-customers.html',
  styleUrl: './admin-customers.css',
})
export class AdminCustomers {
  protected readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  toggleStatus(userId: string, name: string): void {
    this.authService.toggleCustomerStatus(userId);
    this.toastService.info('Customer Updated', `Updated status for ${name}.`);
  }
}
