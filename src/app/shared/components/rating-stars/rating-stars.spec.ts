import { TestBed } from '@angular/core/testing';
import { RatingStars } from './rating-stars';

describe('RatingStars', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingStars],
    }).compileComponents();
  });

  it('should create and display rating', () => {
    const fixture = TestBed.createComponent(RatingStars);
    fixture.componentRef.setInput('rating', 4.8);
    fixture.componentRef.setInput('reviewCount', 42);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('4.8');
    expect(el.textContent).toContain('(42)');
  });
});
