import { computed, Injectable, signal } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { MOCK_USERS } from '../data/mock-data';
import {
  Address,
  ApiResponse,
  AuthSession,
  LoginCredentials,
  RegisterPayload,
  UpdateProfileDto,
  User,
} from '../interfaces';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _users = signal<User[]>(this.loadUsers());
  private readonly _session = signal<AuthSession | null>(this.loadSession());

  readonly users = this._users.asReadonly();
  readonly session = this._session.asReadonly();
  readonly currentUser = computed(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => this._session() !== null);
  readonly isAdmin = computed(() => this._session()?.user.role === 'admin');
  readonly customers = computed(() => this._users().filter((u) => u.role === 'customer'));

  /**
   * Static authentication login.
   * TODO: Replace with HttpClient.post<ApiResponse<AuthSession>>(API_CONFIG.baseUrl + API_CONFIG.endpoints.auth.login, credentials)
   */
  login(credentials: LoginCredentials): ApiResponse<AuthSession> {
    const email = credentials.email.trim().toLowerCase();
    const found = this._users().find((u) => u.email.toLowerCase() === email);

    if (!found) {
      return {
        success: false,
        data: null as unknown as AuthSession,
        message: 'No account found with that email address.',
        timestamp: new Date().toISOString(),
      };
    }

    if (!found.isActive) {
      return {
        success: false,
        data: null as unknown as AuthSession,
        message: 'This account has been suspended. Please contact support.',
        timestamp: new Date().toISOString(),
      };
    }

    const updatedUser: User = { ...found, lastLoginAt: new Date().toISOString() };
    this.updateUserRecord(updatedUser);

    const session: AuthSession = {
      user: updatedUser,
      token: `mock-jwt-${updatedUser.role}-${Date.now()}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    this._session.set(session);
    this.saveSession(session);

    return {
      success: true,
      data: session,
      message: `Welcome back, ${updatedUser.fullName}!`,
      timestamp: new Date().toISOString(),
    };
  }

  loginAsDemoCustomer(): ApiResponse<AuthSession> {
    return this.login({ email: 'alex.morgan@novastore.com', password: 'demo-password' });
  }

  loginAsDemoAdmin(): ApiResponse<AuthSession> {
    return this.login({ email: 'admin@novastore.com', password: 'admin-password' });
  }

  /**
   * Register a new customer account.
   * TODO: Replace with HttpClient.post<ApiResponse<AuthSession>>(API_CONFIG.baseUrl + API_CONFIG.endpoints.auth.register, payload)
   */
  register(payload: RegisterPayload): ApiResponse<AuthSession> {
    const exists = this._users().some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      return {
        success: false,
        data: null as unknown as AuthSession,
        message: 'An account with this email already exists.',
        timestamp: new Date().toISOString(),
      };
    }

    const initials = payload.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');

    const newUser: User = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      avatar: '/images/avatars/customer.svg',
      role: 'customer',
      isActive: true,
      loyaltyPoints: 200,
      walletBalance: 0,
      totalOrders: 0,
      totalSpent: 0,
      addresses: [],
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    void initials;

    this._users.update((list) => [...list, newUser]);
    this.saveUsers();

    const session: AuthSession = {
      user: newUser,
      token: `mock-jwt-customer-${Date.now()}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this._session.set(session);
    this.saveSession(session);

    return {
      success: true,
      data: session,
      message: 'Account created successfully! +200 welcome points added.',
      timestamp: new Date().toISOString(),
    };
  }

  logout(): void {
    this._session.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(API_CONFIG.storageKeys.auth);
    }
  }

  updateProfile(dto: UpdateProfileDto): User | null {
    const current = this.currentUser();
    if (!current) return null;

    const updated: User = {
      ...current,
      fullName: dto.fullName.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone.trim(),
      avatar: dto.avatar ?? current.avatar,
    };

    this.updateUserRecord(updated);
    return updated;
  }

  addAddress(address: Omit<Address, 'id'>): Address | null {
    const current = this.currentUser();
    if (!current) return null;

    const newAddr: Address = {
      ...address,
      id: `addr-${Date.now()}`,
      isDefault: current.addresses.length === 0 ? true : address.isDefault,
    };

    const nextAddresses = newAddr.isDefault
      ? [...current.addresses.map((a) => ({ ...a, isDefault: false })), newAddr]
      : [...current.addresses, newAddr];

    this.updateUserRecord({ ...current, addresses: nextAddresses });
    return newAddr;
  }

  updateAddress(updatedAddr: Address): void {
    const current = this.currentUser();
    if (!current) return;

    const nextAddresses = current.addresses.map((a) => {
      if (a.id === updatedAddr.id) return updatedAddr;
      return updatedAddr.isDefault ? { ...a, isDefault: false } : a;
    });

    this.updateUserRecord({ ...current, addresses: nextAddresses });
  }

  deleteAddress(addressId: string): void {
    const current = this.currentUser();
    if (!current) return;

    let remaining = current.addresses.filter((a) => a.id !== addressId);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining = remaining.map((a, idx) => (idx === 0 ? { ...a, isDefault: true } : a));
    }
    this.updateUserRecord({ ...current, addresses: remaining });
  }

  setDefaultAddress(addressId: string): void {
    const current = this.currentUser();
    if (!current) return;

    const nextAddresses = current.addresses.map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    this.updateUserRecord({ ...current, addresses: nextAddresses });
  }

  toggleCustomerStatus(userId: string): void {
    this._users.update((list) =>
      list.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
    );
    this.saveUsers();
  }

  recordUserOrderStats(userId: string, orderTotal: number): void {
    const target = this._users().find((u) => u.id === userId);
    if (!target) return;

    const updated: User = {
      ...target,
      totalOrders: target.totalOrders + 1,
      totalSpent: Number((target.totalSpent + orderTotal).toFixed(2)),
      loyaltyPoints: target.loyaltyPoints + Math.round(orderTotal),
    };
    this.updateUserRecord(updated);
  }

  private updateUserRecord(updated: User): void {
    this._users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
    this.saveUsers();

    const activeSession = this._session();
    if (activeSession && activeSession.user.id === updated.id) {
      const nextSession: AuthSession = { ...activeSession, user: updated };
      this._session.set(nextSession);
      this.saveSession(nextSession);
    }
  }

  private loadUsers(): User[] {
    if (typeof localStorage === 'undefined') return structuredClone(MOCK_USERS);
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.customers);
      if (raw) return JSON.parse(raw) as User[];
    } catch {
      // Fallback to mock users
    }
    return structuredClone(MOCK_USERS);
  }

  private saveUsers(): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.customers, JSON.stringify(this._users()));
  }

  private loadSession(): AuthSession | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKeys.auth);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  }

  private saveSession(session: AuthSession): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(API_CONFIG.storageKeys.auth, JSON.stringify(session));
  }
}
