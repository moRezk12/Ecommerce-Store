export type UserRole = 'customer' | 'admin';

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  isActive: boolean;
  loyaltyPoints: number;
  walletBalance: number;
  totalOrders: number;
  totalSpent: number;
  addresses: Address[];
  createdAt: string;
  lastLoginAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: string;
}

export interface UpdateProfileDto {
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
}
