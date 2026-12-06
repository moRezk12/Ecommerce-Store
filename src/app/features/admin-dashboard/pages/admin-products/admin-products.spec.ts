import { TestBed } from '@angular/core/testing';
import { AdminProducts } from './admin-products';

describe('AdminProducts', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminProducts],
    }).compileComponents();
  });

  it('should render products inventory table', () => {
    const fixture = TestBed.createComponent(AdminProducts);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Products Inventory');
    expect(el.textContent).toContain('NOVA Studio ANC Headphones');
  });
});
