import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoryService, StoreSettingsService, ToastService } from '../../../core/services';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FormsModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly settingsService = inject(StoreSettingsService);
  protected readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);

  protected readonly newsletterEmail = signal('');

  subscribe(): void {
    const email = this.newsletterEmail().trim();
    if (!email || !email.includes('@')) {
      this.toastService.error('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    this.toastService.success('Subscribed!', `Welcome to NOVA Insider (${email}).`);
    this.newsletterEmail.set('');
  }
}
