export interface ProductVariant {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size?: string;
  priceDelta?: number;
  stock: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

export type ProductBadge = 'NEW' | 'HOT' | 'SALE' | 'LIMITED' | 'BESTSELLER';

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  categoryName: string;
  brandId: string;
  brandName: string;
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  thumbnail: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  tags: string[];
  badge?: ProductBadge;
  isFeatured: boolean;
  isFlashDeal: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductSortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'bestselling';

export interface ProductFilter {
  search?: string;
  categoryId?: string;
  brandIds?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  tag?: string;
  sortBy?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface CreateProductDto {
  name: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  brandId: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  thumbnail: string;
  images?: string[];
  tags?: string[];
  badge?: ProductBadge;
  isFeatured?: boolean;
  isFlashDeal?: boolean;
  isActive?: boolean;
  variants?: ProductVariant[];
  specs?: ProductSpec[];
}
