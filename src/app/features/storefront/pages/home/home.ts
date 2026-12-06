import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../core/interfaces';
import {
  CartService,
  CategoryService,
  CouponService,
  ProductService,
  ToastService,
} from '../../../../core/services';
import { ProductCard } from '../../../../shared/components/product-card/product-card';

type ShowcaseTab = 'featured' | 'bestsellers' | 'new' | 'sale';

export interface HeroSlide {
  id: string;
  stepLabel: string;
  shortTitle: string;
  badge: string;
  headline: string;
  accentWord: string;
  description: string;
  highlights: string[];
  gradientClass: string;
  accentGlowClass: string;
  primaryCtaLabel: string;
  primaryCtaLink: string[];
  primaryCtaParams?: Record<string, string>;
  product: Product;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CurrencyPipe, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly productService = inject(ProductService);
  protected readonly categoryService = inject(CategoryService);
  protected readonly couponService = inject(CouponService);
  protected readonly cartService = inject(CartService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly activeTab = signal<ShowcaseTab>('featured');
  protected readonly countdownSeconds = signal(14 * 3600 + 42 * 60 + 18);

  // Hero Slider state
  protected readonly activeSlideIndex = signal(0);
  protected readonly sliderPaused = signal(false);

  protected readonly heroSlides = computed<HeroSlide[]>(() => {
    const all = this.productService.activeProducts();
    const byId = (id: string) => all.find((p) => p.id === id) ?? all[0];

    const audio = byId('prod-1');
    const laptop = byId('prod-3');
    const watch = byId('prod-2');
    const monitor = byId('prod-14');

    if (!audio) return [];

    const slides: HeroSlide[] = [
      {
        id: 'slide-audio',
        stepLabel: '01',
        shortTitle: 'Studio Audio',
        badge: 'WINTER DROP 2026 • BESTSELLER',
        headline: 'Pure Studio Sound,',
        accentWord: 'Zero Distraction.',
        description:
          'Custom 40mm beryllium drivers with adaptive hybrid ANC (-45dB) and 48 hours of lossless wireless freedom.',
        highlights: ['48h Battery', 'Hybrid ANC', 'USB-C Lossless'],
        gradientClass: 'from-slate-950 via-indigo-950 to-slate-900',
        accentGlowClass: 'bg-indigo-600/35',
        primaryCtaLabel: 'Shop Audio Gear',
        primaryCtaLink: ['/shop'],
        primaryCtaParams: { category: 'cat-audio' },
        product: audio,
      },
      {
        id: 'slide-computing',
        stepLabel: '02',
        shortTitle: 'Creator Laptops',
        badge: 'LIMITED EDITION • PRO WORKSTATION',
        headline: 'Engineered Power for',
        accentWord: 'Modern Creators.',
        description:
          'CNC aluminum 3.2K Tandem OLED 120Hz ultrabook built for 4K timelines, code builds, and effortless portability.',
        highlights: ['3.2K OLED 120Hz', '32GB LPDDR5X', '18h Battery'],
        gradientClass: 'from-slate-950 via-blue-950 to-slate-900',
        accentGlowClass: 'bg-blue-500/30',
        primaryCtaLabel: 'Explore Computing',
        primaryCtaLink: ['/shop'],
        primaryCtaParams: { category: 'cat-computing' },
        product: laptop,
      },
      {
        id: 'slide-wearables',
        stepLabel: '03',
        shortTitle: 'Titanium Watch',
        badge: 'NEW ARRIVAL • AEROSPACE GRADE-5',
        headline: 'Built for Endurance,',
        accentWord: 'Crafted in Titanium.',
        description:
          '3000-nit sapphire AMOLED display, dual-frequency GPS, and 7-day battery engineered for peak performance.',
        highlights: ['Grade-5 Titanium', '3000-nit AMOLED', '100m Waterproof'],
        gradientClass: 'from-slate-950 via-cyan-950 to-slate-900',
        accentGlowClass: 'bg-cyan-500/30',
        primaryCtaLabel: 'Shop Wearables',
        primaryCtaLink: ['/shop'],
        primaryCtaParams: { category: 'cat-wearables' },
        product: watch,
      },
      {
        id: 'slide-deals',
        stepLabel: '04',
        shortTitle: 'Flash Deals',
        badge: 'FLASH EVENT • SAVE UP TO 23%',
        headline: 'Flagship Setups at',
        accentWord: 'Unbeatable Prices.',
        description:
          'Upgrade your studio with QD-OLED 240Hz displays, mechanical keyboards, and instant promo codes at checkout.',
        highlights: ['240Hz QD-OLED', 'Free Express Ship', 'Code: WELCOME20'],
        gradientClass: 'from-slate-950 via-violet-950 to-slate-900',
        accentGlowClass: 'bg-rose-500/25',
        primaryCtaLabel: 'View Flash Deals',
        primaryCtaLink: ['/shop'],
        primaryCtaParams: { sale: 'true' },
        product: monitor,
      },
    ];
    return slides;
  });

  protected readonly currentSlide = computed(() => {
    const slides = this.heroSlides();
    if (slides.length === 0) return null;
    return slides[this.activeSlideIndex() % slides.length];
  });

  protected readonly countdown = computed(() => {
    const total = this.countdownSeconds();
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return {
      hours: String(h).padStart(2, '0'),
      minutes: String(m).padStart(2, '0'),
      seconds: String(s).padStart(2, '0'),
    };
  });

  protected readonly flashDeals = computed(() =>
    this.productService.flashDealProducts().slice(0, 4)
  );

  protected readonly showcaseProducts = computed(() => {
    const all = this.productService.activeProducts();
    switch (this.activeTab()) {
      case 'bestsellers':
        return [...all].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8);
      case 'new':
        return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
      case 'sale':
        return all.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 8);
      default:
        return this.productService.featuredProducts().slice(0, 8);
    }
  });

  constructor() {
    const countdownTimer = setInterval(() => {
      this.countdownSeconds.update((v) => (v > 0 ? v - 1 : 24 * 3600));
    }, 1000);

    const slideTimer = setInterval(() => {
      if (!this.sliderPaused() && this.heroSlides().length > 1) {
        this.nextSlide();
      }
    }, 5500);

    this.destroyRef.onDestroy(() => {
      clearInterval(countdownTimer);
      clearInterval(slideTimer);
    });
  }

  nextSlide(): void {
    const len = this.heroSlides().length;
    if (len === 0) return;
    this.activeSlideIndex.update((i) => (i + 1) % len);
  }

  prevSlide(): void {
    const len = this.heroSlides().length;
    if (len === 0) return;
    this.activeSlideIndex.update((i) => (i - 1 + len) % len);
  }

  goToSlide(index: number): void {
    const len = this.heroSlides().length;
    if (index >= 0 && index < len) {
      this.activeSlideIndex.set(index);
    }
  }

  addSlideProductToCart(product: Product): void {
    this.cartService.addItem(product, 1, product.variants[0]);
    this.cartService.openDrawer();
  }

  copyPromoCode(code: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    this.toastService.success('Promo Code Copied', `Use "${code}" at checkout.`);
  }
}
