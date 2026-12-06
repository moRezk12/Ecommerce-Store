import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_PRODUCTS } from '../../../../core/data/mock-data';
import { CartService } from '../../../../core/services';
import { CheckoutPage } from './checkout-page';

describe('CheckoutPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render checkout flow when cart has items', () => {
    const cartService = TestBed.inject(CartService);
    cartService.clearCart();
    cartService.addItem(MOCK_PRODUCTS[0], 1);

    const fixture = TestBed.createComponent(CheckoutPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Complete Your Order');
    expect(el.textContent).toContain('Shipping Address');
  });
});
