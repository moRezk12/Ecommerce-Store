import { Injectable, signal } from '@angular/core';
import { ToastNotification } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<ToastNotification[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(
    title: string,
    type: ToastNotification['type'] = 'info',
    message?: string,
    durationMs = 3500
  ): void {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const toast: ToastNotification = { id, type, title, message, durationMs };
    this._toasts.update((list) => [...list, toast]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(title: string, message?: string): void {
    this.show(title, 'success', message);
  }

  error(title: string, message?: string): void {
    this.show(title, 'error', message, 4500);
  }

  info(title: string, message?: string): void {
    this.show(title, 'info', message);
  }

  warning(title: string, message?: string): void {
    this.show(title, 'warning', message, 4000);
  }

  dismiss(id: string): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
