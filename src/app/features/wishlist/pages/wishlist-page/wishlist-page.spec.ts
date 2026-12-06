import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WishlistPage } from './wishlist-page';

describe('WishlistPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WishlistPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render wishlist header', () => {
    const fixture = TestBed.createComponent(WishlistPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Your Wishlist');
  });
});
