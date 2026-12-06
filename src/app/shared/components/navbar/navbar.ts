import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  AuthService,
  CartService,
  CategoryService,
  CompareService,
  ProductService,
  StoreSettingsService,
  WishlistService,
} from '../../../core/services';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, FormsModule, CurrencyPipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  protected readonly authService = inject(AuthService);
  protected readonly cartService = inject(CartService);
  protected readonly wishlistService = inject(WishlistService);
  protected readonly compareService = inject(CompareService);
  protected readonly productService = inject(ProductService);
  protected readonly categoryService = inject(CategoryService);
  protected readonly settingsService = inject(StoreSettingsService);
  private readonly router = inject(Router);

  protected readonly searchQuery = signal('');
  protected readonly searchFocused = signal(false);
  protected readonly mobileMenuOpen = signal(false);

  protected readonly suggestions = computed(() =>
    this.productService.searchSuggestions(this.searchQuery(), 5)
  );

  submitSearch(): void {
    const q = this.searchQuery().trim();
    this.searchFocused.set(false);
    this.mobileMenuOpen.set(false);
    this.router.navigate(['/shop'], { queryParams: q ? { search: q } : {} });
  }

  selectSuggestion(slug: string): void {
    this.searchFocused.set(false);
    this.searchQuery.set('');
    this.router.navigate(['/shop/product', slug]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
