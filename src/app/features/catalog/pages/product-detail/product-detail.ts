import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductVariant } from '../../../../core/interfaces';
import {
  AuthService,
  CartService,
  CompareService,
  ProductService,
  ToastService,
  WishlistService,
} from '../../../../core/services';
import { ProductCard } from '../../../../shared/components/product-card/product-card';
import { RatingStars } from '../../../../shared/components/rating-stars/rating-stars';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe, FormsModule, RatingStars, ProductCard],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail {
  protected readonly productService = inject(ProductService);
  protected readonly cartService = inject(CartService);
  protected readonly wishlistService = inject(WishlistService);
  protected readonly compareService = inject(CompareService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly slug = signal('');
  protected readonly product = computed(() => this.productService.getBySlug(this.slug()));
  protected readonly selectedImageIndex = signal(0);
  protected readonly selectedVariant = signal<ProductVariant | undefined>(undefined);
  protected readonly quantity = signal(1);
  protected readonly activeInfoTab = signal<'overview' | 'specs' | 'reviews'>('overview');

  // Cursor-tracking hover zoom state
  protected readonly zoomActive = signal(false);
  protected readonly zoomX = signal(50);
  protected readonly zoomY = signal(50);

  // Review form
  protected readonly reviewRating = signal(5);
  protected readonly reviewTitle = signal('');
  protected readonly reviewComment = signal('');

  protected readonly galleryImages = computed(() => {
    const p = this.product();
    if (!p) return [];
    return p.images.length > 0 ? p.images : [p.thumbnail];
  });

  protected readonly activeImage = computed(() => {
    const imgs = this.galleryImages();
    if (imgs.length === 0) return '';
    return imgs[this.selectedImageIndex() % imgs.length];
  });

  protected readonly activeViewLabel = computed(() => {
    const labels = ['Front View', 'Studio View', 'Macro Detail', 'In The Box'];
    return labels[this.selectedImageIndex()] ?? `View ${this.selectedImageIndex() + 1}`;
  });

  protected readonly activePrice = computed(() => {
    const p = this.product();
    if (!p) return 0;
    return p.price + (this.selectedVariant()?.priceDelta ?? 0);
  });

  protected readonly reviews = computed(() => {
    const p = this.product();
    return p ? this.productService.getReviewsForProduct(p.id) : [];
  });

  protected readonly relatedProducts = computed(() => {
    const p = this.product();
    return p ? this.productService.getRelatedProducts(p, 4) : [];
  });

  constructor() {
    const sub = this.route.paramMap.subscribe((params) => {
      const s = params.get('slug') ?? '';
      this.slug.set(s);
      const prod = this.productService.getBySlug(s);
      if (prod) {
        this.selectedImageIndex.set(0);
        this.selectedVariant.set(prod.variants[0]);
        this.quantity.set(1);
        this.zoomActive.set(false);
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  selectImage(index: number): void {
    const len = this.galleryImages().length;
    if (index >= 0 && index < len) {
      this.selectedImageIndex.set(index);
    }
  }

  prevImage(event?: Event): void {
    event?.stopPropagation();
    const len = this.galleryImages().length;
    if (len <= 1) return;
    this.selectedImageIndex.update((i) => (i - 1 + len) % len);
  }

  nextImage(event?: Event): void {
    event?.stopPropagation();
    const len = this.galleryImages().length;
    if (len <= 1) return;
    this.selectedImageIndex.update((i) => (i + 1) % len);
  }

  onImageMouseEnter(): void {
    this.zoomActive.set(true);
  }

  onImageMouseLeave(): void {
    this.zoomActive.set(false);
    this.zoomX.set(50);
    this.zoomY.set(50);
  }

  onImageMouseMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const rawX = ((event.clientX - rect.left) / rect.width) * 100;
    const rawY = ((event.clientY - rect.top) / rect.height) * 100;

    this.zoomX.set(Math.min(100, Math.max(0, Number(rawX.toFixed(2)))));
    this.zoomY.set(Math.min(100, Math.max(0, Number(rawY.toFixed(2)))));
    if (!this.zoomActive()) {
      this.zoomActive.set(true);
    }
  }

  addToCart(): void {
    const p = this.product();
    if (!p || p.stock === 0) return;
    this.cartService.addItem(p, this.quantity(), this.selectedVariant());
    this.cartService.openDrawer();
  }

  buyNow(): void {
    const p = this.product();
    if (!p || p.stock === 0) return;
    this.cartService.addItem(p, this.quantity(), this.selectedVariant());
    this.router.navigate(['/checkout']);
  }

  submitReview(): void {
    const p = this.product();
    if (!p) return;
    if (!this.reviewTitle().trim() || !this.reviewComment().trim()) {
      this.toastService.error('Missing Fields', 'Please enter a review title and comment.');
      return;
    }

    const user = this.authService.currentUser();
    this.productService.addReview(p.id, {
      userId: user?.id ?? 'guest',
      userName: user?.fullName ?? 'Verified Shopper',
      rating: this.reviewRating(),
      title: this.reviewTitle().trim(),
      comment: this.reviewComment().trim(),
      verifiedPurchase: Boolean(user),
    });

    this.reviewTitle.set('');
    this.reviewComment.set('');
    this.reviewRating.set(5);
    this.toastService.success('Review Published', 'Thank you for sharing your feedback!');
  }
}
