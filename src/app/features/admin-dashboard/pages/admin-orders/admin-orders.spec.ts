import { TestBed } from '@angular/core/testing';
import { AdminOrders } from './admin-orders';

describe('AdminOrders', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOrders],
    }).compileComponents();
  });

  it('should render orders table', () => {
    const fixture = TestBed.createComponent(AdminOrders);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Orders Management');
    expect(el.textContent).toContain('NV-2026-8412');
  });
});
