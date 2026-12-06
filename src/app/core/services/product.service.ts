import { computed, inject, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { MOCK_PRODUCTS, MOCK_REVIEWS } from '../data/mock-data';
import {
  CreateProductDto,
  PaginatedResult,
  Product,
  ProductFilter,
  ProductReview,
} from '../interfaces';
import { CategoryService } from './category.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly categoryService = inject(CategoryService);

  private readonly _products = signal<Product[]>(this.loadProducts());
  private readonly _reviews = signal<ProductReview[]>(structuredClone(MOCK_REVIEWS));
  private readonly _quickViewProduct = signal<Product | null>(null);

  readonly products = this._products.asReadonly();
  readonly activeProducts = computed(() => this._products().filter((p) => p.isActive));
  readonly featuredProducts = computed(() =>
    this.activeProducts().filter((p) => p.isFeatured)
  );
  readonly flashDealProducts = computed(() =>
    this.activeProducts().filter((p) => p.isFlashDeal)
  );
  readonly lowStockProducts = computed(() =>
    this._products().filter((p) => p.stock <= p.lowStockThreshold)
  );
  readonly quickViewProduct = this._quickViewProduct.asReadonly();

  openQuickView(product: Product): void {
    this._quickViewProduct.set(product);
  }

  closeQuickView(): void {
    this._quickViewProduct.set(null);
  }

  getById(id: string): Product | undefined {
    return this._products().find((p) => p.id === id);
  }

  getBySlug(slug: string): Product | undefined {
    return this._products().find((p) => p.slug === slug);
  }

  getRelatedProducts(product: Product, limit = 4): Product[] {
    return this.activeProducts()
      .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.brandId === product.brandId))
      .slice(0, limit);
  }

  getReviewsForProduct(productId: string): ProductReview[] {
    return this._reviews()
      .filter((r) => r.productId === productId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  addReview(
    productId: string,
    review: Omit<ProductReview, 'id' | 'productId' | 'createdAt' | 'helpfulCount'>
  ): ProductReview {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      productId,
      helpfulCount: 0,
      createdAt: new Date().toISOString(),
    };
    this._reviews.update((list) => [newReview, ...list]);

    const allReviews = this.getReviewsForProduct(productId);
    const avg =
      allReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(allReviews.length, 1);

    this.updateProduct(productId, {
      rating: Number(avg.toFixed(1)),
      reviewCount: allReviews.length,
    });
    return newReview;
  }

  /**
   * Filter, sort, and paginate products.
   * TODO: Replace with HttpClient.get<ApiResponse<PaginatedResult<Product>>>(API_CONFIG.baseUrl + API_CONFIG.endpoints.products, { params })
   */
  filterProducts(filter: ProductFilter): PaginatedResult<Product> {
    let list = [...this.activeProducts()];

    if (filter.search?.trim()) {
      const q = filter.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filter.categoryId) {
      list = list.filter((p) => p.categoryId === filter.categoryId);
    }

    if (filter.brandIds && filter.brandIds.length > 0) {
      list = list.filter((p) => filter.brandIds!.includes(p.brandId));
    }

    if (filter.minPrice !== undefined) {
      list = list.filter((p) => p.price >= filter.minPrice!);
    }

    if (filter.maxPrice !== undefined) {
      list = list.filter((p) => p.price <= filter.maxPrice!);
    }

    if (filter.minRating !== undefined && filter.minRating > 0) {
      list = list.filter((p) => p.rating >= filter.minRating!);
    }

    if (filter.inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    if (filter.onSaleOnly) {
      list = list.filter((p) => Boolean(p.compareAtPrice && p.compareAtPrice > p.price));
    }

    if (filter.tag) {
      list = list.filter((p) => p.tags.includes(filter.tag!));
    }

    switch (filter.sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case 'bestselling':
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 9;
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const items = list.slice((safePage - 1) * pageSize, safePage * pageSize);

    return {
      items,
      total,
      page: safePage,
      pageSize,
      totalPages,
    };
  }

  searchSuggestions(query: string, limit = 5): Product[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return this.activeProducts()
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q)
      )
      .slice(0, limit);
  }

  createProduct(dto: CreateProductDto): Product {
    const category = this.categoryService.getById(dto.categoryId);
    const brand = this.categoryService.getBrandById(dto.brandId);
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const discountPercent =
      dto.compareAtPrice && dto.compareAtPrice > dto.price
        ? Math.round(((dto.compareAtPrice - dto.price) / dto.compareAtPrice) * 100)
        : undefined;

    const product: Product = {
      id: `prod-${Date.now()}`,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      sku: dto.sku.trim(),
      name: dto.name.trim(),
      shortDescription: dto.shortDescription.trim(),
      description: dto.description.trim(),
      categoryId: dto.categoryId,
      categoryName: category?.name ?? 'General',
      brandId: dto.brandId,
      brandName: brand?.name ?? 'NOVA',
      price: dto.price,
      compareAtPrice: dto.compareAtPrice,
      discountPercent,
      rating: 5.0,
      reviewCount: 0,
      stock: dto.stock,
      lowStockThreshold: 5,
      thumbnail: dto.thumbnail || '/images/products/aerobook-15-pro.svg',
      images: dto.images?.length ? dto.images : [dto.thumbnail || '/images/products/aerobook-15-pro.svg'],
      variants: dto.variants ?? [],
      specs: dto.specs ?? [],
      tags: dto.tags ?? [],
      badge: dto.badge,
      isFeatured: dto.isFeatured ?? false,
      isFlashDeal: dto.isFlashDeal ?? false,
      isActive: dto.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this._products.update((list) => [product, ...list]);
    this.persist();
    return product;
  }

  updateProduct(id: string, patch: Partial<Product>): void {
    this._products.update((list) =>
      list.map((p) => {
        if (p.id !== id) return p;
        const nextPrice = patch.price ?? p.price;
        const nextCompare = patch.compareAtPrice !== undefined ? patch.compareAtPrice : p.compareAtPrice;
        const discountPercent =
          nextCompare && nextCompare > nextPrice
            ? Math.round(((nextCompare - nextPrice) / nextCompare) * 100)
            : undefined;
        return {
          ...p,
          ...patch,
          discountPercent,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    this.persist();
  }

  decrementStock(productId: string, quantity: number): void {
    this._products.update((list) =>
      list.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock - quantity) } : p
      )
    );
    this.persist();
  }

  deleteProduct(id: string): void {
    this._products.update((list) => list.filter((p) => p.id !== id));
    this.persist();
  }

  private loadProducts(): Product[] {
    if (typeof localStorage === 'undefined') return structuredClone(MOCK_PRODUCTS);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.products);
      if (raw) {
        const parsed = JSON.parse(raw) as Product[];
        return parsed.map((p) => {
          const mockMatch = MOCK_PRODUCTS.find((m) => m.id === p.id);
          if (mockMatch && p.images.length < mockMatch.images.length) {
            return { ...p, images: [...mockMatch.images] };
          }
          return p;
        });
      }
    } catch {
      // Ignore corrupt storage
    }
    return structuredClone(MOCK_PRODUCTS);
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.products, JSON.stringify(this._products()));
  }
}
