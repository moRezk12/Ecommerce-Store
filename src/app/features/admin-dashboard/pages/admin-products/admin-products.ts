import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../../../core/interfaces';
import { CategoryService, ProductService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-products',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css',
})
export class AdminProducts {
  protected readonly productService = inject(ProductService);
  protected readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);

  protected readonly searchQuery = signal('');
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);

  // Form fields
  protected readonly name = signal('');
  protected readonly sku = signal('');
  protected readonly shortDescription = signal('');
  protected readonly description = signal('');
  protected readonly categoryId = signal('cat-computing');
  protected readonly brandId = signal('brand-nova');
  protected readonly price = signal(199);
  protected readonly compareAtPrice = signal<number | undefined>(undefined);
  protected readonly stock = signal(20);
  protected readonly isFeatured = signal(false);
  protected readonly isFlashDeal = signal(false);

  protected readonly filteredProducts = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.productService.products();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  });

  openCreate(): void {
    this.editingId.set(null);
    this.name.set('');
    this.sku.set(`NV-SKU-${Math.floor(100 + Math.random() * 900)}`);
    this.shortDescription.set('');
    this.description.set('');
    this.categoryId.set('cat-computing');
    this.brandId.set('brand-nova');
    this.price.set(199);
    this.compareAtPrice.set(undefined);
    this.stock.set(20);
    this.isFeatured.set(false);
    this.isFlashDeal.set(false);
    this.showForm.set(true);
  }

  openEdit(product: Product): void {
    this.editingId.set(product.id);
    this.name.set(product.name);
    this.sku.set(product.sku);
    this.shortDescription.set(product.shortDescription);
    this.description.set(product.description);
    this.categoryId.set(product.categoryId);
    this.brandId.set(product.brandId);
    this.price.set(product.price);
    this.compareAtPrice.set(product.compareAtPrice);
    this.stock.set(product.stock);
    this.isFeatured.set(product.isFeatured);
    this.isFlashDeal.set(product.isFlashDeal);
    this.showForm.set(true);
  }

  saveProduct(): void {
    if (!this.name().trim() || !this.sku().trim()) {
      this.toastService.error('Validation Error', 'Product name and SKU are required.');
      return;
    }

    const editId = this.editingId();
    if (editId) {
      const cat = this.categoryService.getById(this.categoryId());
      const brand = this.categoryService.getBrandById(this.brandId());
      this.productService.updateProduct(editId, {
        name: this.name().trim(),
        sku: this.sku().trim(),
        shortDescription: this.shortDescription().trim(),
        description: this.description().trim() || this.shortDescription().trim(),
        categoryId: this.categoryId(),
        categoryName: cat?.name ?? 'General',
        brandId: this.brandId(),
        brandName: brand?.name ?? 'NOVA',
        price: Number(this.price()),
        compareAtPrice: this.compareAtPrice() ? Number(this.compareAtPrice()) : undefined,
        stock: Number(this.stock()),
        isFeatured: this.isFeatured(),
        isFlashDeal: this.isFlashDeal(),
      });
      this.toastService.success('Product Updated', this.name());
    } else {
      this.productService.createProduct({
        name: this.name(),
        sku: this.sku(),
        shortDescription: this.shortDescription() || 'Newly curated store product.',
        description: this.description() || this.shortDescription() || 'Newly curated store product.',
        categoryId: this.categoryId(),
        brandId: this.brandId(),
        price: Number(this.price()),
        compareAtPrice: this.compareAtPrice() ? Number(this.compareAtPrice()) : undefined,
        stock: Number(this.stock()),
        thumbnail: '/images/products/aerobook-15-pro.svg',
        badge: 'NEW',
        isFeatured: this.isFeatured(),
        isFlashDeal: this.isFlashDeal(),
      });
      this.toastService.success('Product Created', this.name());
    }

    this.showForm.set(false);
  }

  toggleActive(product: Product): void {
    this.productService.updateProduct(product.id, { isActive: !product.isActive });
  }

  deleteProduct(product: Product): void {
    this.productService.deleteProduct(product.id);
    this.toastService.info('Product Deleted', product.name);
  }
}
