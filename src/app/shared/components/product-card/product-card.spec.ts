import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_PRODUCTS } from '../../../core/data/mock-data';
import { CartService } from '../../../core/services';
import { ProductCard } from './product-card';

describe('ProductCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render product title and price', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', MOCK_PRODUCTS[0]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain(MOCK_PRODUCTS[0].name);
    expect(el.textContent).toContain('$329.00');
  });

  it('should add product to cart when Add button clicked', () => {
    const cartService = TestBed.inject(CartService);
    cartService.clearCart();

    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', MOCK_PRODUCTS[0]);
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    );
    const addBtn = buttons.find((b) =>
      b.textContent?.trim().includes('Add')
    ) as HTMLButtonElement;
    addBtn.click();

    expect(cartService.itemCount()).toBe(1);
  });
});
