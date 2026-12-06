import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_PRODUCTS } from '../../../core/data/mock-data';
import { CartService } from '../../../core/services';
import { CartDrawer } from './cart-drawer';

describe('CartDrawer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartDrawer],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should display cart items when open', () => {
    const cartService = TestBed.inject(CartService);
    cartService.clearCart();
    cartService.addItem(MOCK_PRODUCTS[0], 1);
    cartService.openDrawer();

    const fixture = TestBed.createComponent(CartDrawer);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain(MOCK_PRODUCTS[0].name);
    expect(el.textContent).toContain('Checkout');
  });
});
