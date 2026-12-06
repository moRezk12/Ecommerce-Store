import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-user-profile',
  imports: [FormsModule],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.css',
})
export class UserProfile {
  protected readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  protected readonly fullName = signal(this.authService.currentUser()?.fullName ?? '');
  protected readonly email = signal(this.authService.currentUser()?.email ?? '');
  protected readonly phone = signal(this.authService.currentUser()?.phone ?? '');

  saveProfile(): void {
    if (!this.fullName().trim() || !this.email().trim()) {
      this.toastService.error('Invalid Input', 'Name and email are required.');
      return;
    }
    this.authService.updateProfile({
      fullName: this.fullName(),
      email: this.email(),
      phone: this.phone(),
    });
    this.toastService.success('Profile Updated', 'Your account details have been saved.');
  }
}
