export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  icon: string;
  productCount: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logoText: string;
  tagline: string;
  country: string;
}

export interface CreateCategoryDto {
  name: string;
  description: string;
  image?: string;
  icon?: string;
  isFeatured?: boolean;
  isActive?: boolean;
}
