import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-user-addresses',
  imports: [FormsModule],
  templateUrl: './user-addresses.html',
  styleUrl: './user-addresses.css',
})
export class UserAddresses {
  protected readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  protected readonly showAddForm = signal(false);
  protected readonly label = signal('Home');
  protected readonly fullName = signal(this.authService.currentUser()?.fullName ?? '');
  protected readonly phone = signal(this.authService.currentUser()?.phone ?? '');
  protected readonly street = signal('');
  protected readonly city = signal('');
  protected readonly state = signal('');
  protected readonly postalCode = signal('');
  protected readonly country = signal('United States');
  protected readonly isDefault = signal(false);

  addAddress(): void {
    if (!this.street().trim() || !this.city().trim()) {
      this.toastService.error('Missing Fields', 'Please provide street and city.');
      return;
    }

    this.authService.addAddress({
      label: this.label().trim() || 'Address',
      fullName: this.fullName().trim(),
      phone: this.phone().trim(),
      street: this.street().trim(),
      city: this.city().trim(),
      state: this.state().trim(),
      postalCode: this.postalCode().trim(),
      country: this.country().trim(),
      isDefault: this.isDefault(),
    });

    this.street.set('');
    this.city.set('');
    this.state.set('');
    this.postalCode.set('');
    this.showAddForm.set(false);
    this.toastService.success('Address Saved', 'Your delivery address was added.');
  }
}
