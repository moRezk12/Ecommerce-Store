import { Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { DEFAULT_STORE_SETTINGS } from '../data/mock-data';
import { StoreSettings } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class StoreSettingsService {
  private readonly _settings = signal<StoreSettings>(this.loadSettings());
  readonly settings = this._settings.asReadonly();

  updateSettings(patch: Partial<StoreSettings>): void {
    this._settings.update((curr) => ({ ...curr, ...patch }));
    this.persist();
  }

  resetDefaults(): void {
    this._settings.set(structuredClone(DEFAULT_STORE_SETTINGS));
    this.persist();
  }

  private loadSettings(): StoreSettings {
    if (typeof localStorage === 'undefined') return structuredClone(DEFAULT_STORE_SETTINGS);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.settings);
      if (raw) return { ...DEFAULT_STORE_SETTINGS, ...(JSON.parse(raw) as Partial<StoreSettings>) };
    } catch {
      // Ignore corrupt storage
    }
    return structuredClone(DEFAULT_STORE_SETTINGS);
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.settings, JSON.stringify(this._settings()));
  }
}
