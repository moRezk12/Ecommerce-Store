import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductDetail } from './product-detail';

describe('ProductDetail', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetail],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'nova-anc-headphones' })),
          },
        },
      ],
    }).compileComponents();
  });

  it('should display product details for matching slug', () => {
    const fixture = TestBed.createComponent(ProductDetail);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('NOVA Studio ANC Headphones');
    expect(el.textContent).toContain('$329.00');
  });

  it('should switch large main image when thumbnail or next arrow is clicked', () => {
    const fixture = TestBed.createComponent(ProductDetail);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const mainImg = el.querySelector('[data-testid="product-main-image"]') as HTMLImageElement;
    expect(mainImg.getAttribute('src')).toContain('nova-anc-headphones.svg');

    const thumb2 = el.querySelector(
      'button[aria-label="Select product view 2"]'
    ) as HTMLButtonElement;
    thumb2.click();
    fixture.detectChanges();
    expect(mainImg.getAttribute('src')).toContain('nova-anc-headphones-alt.svg');

    const nextBtn = el.querySelector(
      'button[aria-label="Next product image"]'
    ) as HTMLButtonElement;
    nextBtn.click();
    fixture.detectChanges();
    expect(mainImg.getAttribute('src')).toContain('nova-anc-headphones-detail.svg');
  });

  it('should zoom image at cursor position on mouse hover and reset on leave', () => {
    const fixture = TestBed.createComponent(ProductDetail);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const stage = el.querySelector('[data-testid="product-zoom-stage"]') as HTMLElement;
    const mainImg = el.querySelector('[data-testid="product-main-image"]') as HTMLImageElement;

    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 400,
      right: 400,
      bottom: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    stage.dispatchEvent(new MouseEvent('mouseenter'));
    stage.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 300 }));
    fixture.detectChanges();

    expect(mainImg.style.transform).toContain('scale(2.2)');
    expect(mainImg.style.transformOrigin).toContain('25% 75%');

    stage.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(mainImg.style.transform).toContain('scale(1)');
  });
});
