import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create storefront home page and render hero slider', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Pure Studio Sound');
    expect(el.textContent).toContain('Flash Deals of the Day');
  });

  it('should switch slides when Next button or slide tab is clicked', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const nextBtn = (fixture.nativeElement as HTMLElement).querySelector(
      'button[aria-label="Next slide"]'
    ) as HTMLButtonElement;
    nextBtn.click();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Engineered Power for');
  });
});
