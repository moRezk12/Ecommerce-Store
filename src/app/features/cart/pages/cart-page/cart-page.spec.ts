import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_PRODUCTS } from '../../../../core/data/mock-data';
import { CartService } from '../../../../core/services';
import { CartPage } from './cart-page';

describe('CartPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render cart items and order summary', () => {
    const cartService = TestBed.inject(CartService);
    cartService.clearCart();
    cartService.addItem(MOCK_PRODUCTS[0], 2);

    const fixture = TestBed.createComponent(CartPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Order Summary');
    expect(el.textContent).toContain(MOCK_PRODUCTS[0].name);
  });
});
