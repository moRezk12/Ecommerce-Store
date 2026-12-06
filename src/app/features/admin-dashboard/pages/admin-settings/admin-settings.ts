import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StoreSettingsService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-settings',
  imports: [FormsModule],
  templateUrl: './admin-settings.html',
  styleUrl: './admin-settings.css',
})
export class AdminSettings {
  private readonly settingsService = inject(StoreSettingsService);
  private readonly toastService = inject(ToastService);

  protected readonly storeName = signal(this.settingsService.settings().storeName);
  protected readonly storeTagline = signal(this.settingsService.settings().storeTagline);
  protected readonly supportEmail = signal(this.settingsService.settings().supportEmail);
  protected readonly taxRatePercent = signal(this.settingsService.settings().taxRatePercent);
  protected readonly freeShippingThreshold = signal(
    this.settingsService.settings().freeShippingThreshold
  );
  protected readonly announcementEnabled = signal(
    this.settingsService.settings().announcementEnabled
  );
  protected readonly announcementText = signal(this.settingsService.settings().announcementText);

  save(): void {
    this.settingsService.updateSettings({
      storeName: this.storeName(),
      storeTagline: this.storeTagline(),
      supportEmail: this.supportEmail(),
      taxRatePercent: Number(this.taxRatePercent()),
      freeShippingThreshold: Number(this.freeShippingThreshold()),
      announcementEnabled: this.announcementEnabled(),
      announcementText: this.announcementText(),
    });
    this.toastService.success('Settings Saved', 'Storefront configuration updated.');
  }

  reset(): void {
    this.settingsService.resetDefaults();
    const s = this.settingsService.settings();
    this.storeName.set(s.storeName);
    this.storeTagline.set(s.storeTagline);
    this.supportEmail.set(s.supportEmail);
    this.taxRatePercent.set(s.taxRatePercent);
    this.freeShippingThreshold.set(s.freeShippingThreshold);
    this.announcementEnabled.set(s.announcementEnabled);
    this.announcementText.set(s.announcementText);
    this.toastService.info('Defaults Restored');
  }
}
