import { computed, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { MOCK_BRANDS, MOCK_CATEGORIES } from '../data/mock-data';
import { Brand, Category, CreateCategoryDto } from '../interfaces';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly _categories = signal<Category[]>(this.loadCategories());
  private readonly _brands = signal<Brand[]>(structuredClone(MOCK_BRANDS));

  readonly categories = this._categories.asReadonly();
  readonly activeCategories = computed(() => this._categories().filter((c) => c.isActive));
  readonly featuredCategories = computed(() =>
    this._categories().filter((c) => c.isActive && c.isFeatured)
  );
  readonly brands = this._brands.asReadonly();

  getById(id: string): Category | undefined {
    return this._categories().find((c) => c.id === id);
  }

  getBySlug(slug: string): Category | undefined {
    return this._categories().find((c) => c.slug === slug);
  }

  getBrandById(id: string): Brand | undefined {
    return this._brands().find((b) => b.id === id);
  }

  /**
   * TODO: Replace with HttpClient.post(API_CONFIG.baseUrl + API_CONFIG.endpoints.categories, dto)
   */
  createCategory(dto: CreateCategoryDto): Category {
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created: Category = {
      id: `cat-${Date.now()}`,
      slug,
      name: dto.name.trim(),
      description: dto.description.trim(),
      image: dto.image || '/images/categories/computing.svg',
      icon: dto.icon || 'tag',
      productCount: 0,
      isFeatured: dto.isFeatured ?? true,
      isActive: dto.isActive ?? true,
    };

    this._categories.update((list) => [...list, created]);
    this.persist();
    return created;
  }

  updateCategory(id: string, patch: Partial<Category>): void {
    this._categories.update((list) =>
      list.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
    this.persist();
  }

  deleteCategory(id: string): void {
    this._categories.update((list) => list.filter((c) => c.id !== id));
    this.persist();
  }

  private loadCategories(): Category[] {
    if (typeof localStorage === 'undefined') return structuredClone(MOCK_CATEGORIES);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.categories);
      if (raw) return JSON.parse(raw) as Category[];
    } catch {
      // Ignore corrupt storage
    }
    return structuredClone(MOCK_CATEGORIES);
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.categories, JSON.stringify(this._categories()));
  }
}
