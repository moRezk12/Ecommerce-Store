import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProductSortOption } from '../../../../core/interfaces';
import { CategoryService, ProductService } from '../../../../core/services';
import { ProductCard } from '../../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-shop',
  imports: [FormsModule, CurrencyPipe, ProductCard],
  templateUrl: './shop.html',
  styleUrl: './shop.css',
})
export class Shop {
  protected readonly productService = inject(ProductService);
  protected readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly search = signal('');
  protected readonly selectedCategoryId = signal('');
  protected readonly selectedBrandIds = signal<string[]>([]);
  protected readonly maxPrice = signal<number>(2600);
  protected readonly minRating = signal<number>(0);
  protected readonly inStockOnly = signal(false);
  protected readonly onSaleOnly = signal(false);
  protected readonly sortBy = signal<ProductSortOption>('featured');
  protected readonly page = signal(1);
  protected readonly viewMode = signal<'grid' | 'list'>('grid');
  protected readonly mobileFiltersOpen = signal(false);

  protected readonly result = computed(() =>
    this.productService.filterProducts({
      search: this.search(),
      categoryId: this.selectedCategoryId() || undefined,
      brandIds: this.selectedBrandIds(),
      maxPrice: this.maxPrice(),
      minRating: this.minRating(),
      inStockOnly: this.inStockOnly(),
      onSaleOnly: this.onSaleOnly(),
      sortBy: this.sortBy(),
      page: this.page(),
      pageSize: 9,
    })
  );

  protected readonly pagesArray = computed(() =>
    Array.from({ length: this.result().totalPages }, (_, i) => i + 1)
  );

  constructor() {
    const sub = this.route.queryParamMap.subscribe((params) => {
      const searchParam = params.get('search') ?? '';
      const catParam = params.get('category') ?? '';
      const saleParam = params.get('sale') === 'true';
      this.search.set(searchParam);
      this.selectedCategoryId.set(catParam);
      this.onSaleOnly.set(saleParam);
      this.page.set(1);
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  toggleBrand(brandId: string): void {
    this.selectedBrandIds.update((curr) =>
      curr.includes(brandId) ? curr.filter((id) => id !== brandId) : [...curr, brandId]
    );
    this.page.set(1);
  }

  selectCategory(categoryId: string): void {
    this.selectedCategoryId.set(categoryId);
    this.page.set(1);
  }

  resetFilters(): void {
    this.search.set('');
    this.selectedCategoryId.set('');
    this.selectedBrandIds.set([]);
    this.maxPrice.set(2600);
    this.minRating.set(0);
    this.inStockOnly.set(false);
    this.onSaleOnly.set(false);
    this.sortBy.set('featured');
    this.page.set(1);
  }
}
