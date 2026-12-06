import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_PRODUCTS } from '../../../core/data/mock-data';
import { ProductService } from '../../../core/services';
import { QuickViewModal } from './quick-view-modal';

describe('QuickViewModal', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickViewModal],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render selected quick view product', () => {
    const productService = TestBed.inject(ProductService);
    productService.openQuickView(MOCK_PRODUCTS[0]);

    const fixture = TestBed.createComponent(QuickViewModal);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain(MOCK_PRODUCTS[0].name);
  });
});
