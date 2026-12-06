import { TestBed } from '@angular/core/testing';
import { AdminCoupons } from './admin-coupons';

describe('AdminCoupons', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCoupons],
    }).compileComponents();
  });

  it('should render promo codes list', () => {
    const fixture = TestBed.createComponent(AdminCoupons);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('WELCOME20');
  });
});
