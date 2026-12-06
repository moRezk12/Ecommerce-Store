import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../../core/services';
import { UserOrders } from './user-orders';

describe('UserOrders', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserOrders],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render customer order list', () => {
    const auth = TestBed.inject(AuthService);
    auth.loginAsDemoCustomer();

    const fixture = TestBed.createComponent(UserOrders);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('My Orders');
    expect(el.textContent).toContain('NV-2026-8412');
  });
});
