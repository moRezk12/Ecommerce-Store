import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, OrderService, ProductService } from '../../../../core/services';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  protected readonly authService = inject(AuthService);
  protected readonly orderService = inject(OrderService);
  protected readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  protected readonly sidebarOpen = signal(false);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
