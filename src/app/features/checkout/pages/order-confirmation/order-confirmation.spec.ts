import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { OrderConfirmation } from './order-confirmation';

describe('OrderConfirmation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderConfirmation],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ orderNumber: 'NV-2026-8412' })),
          },
        },
      ],
    }).compileComponents();
  });

  it('should render order confirmation details', () => {
    const fixture = TestBed.createComponent(OrderConfirmation);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('NV-2026-8412');
    expect(el.textContent).toContain('ORDER CONFIRMED');
  });
});
