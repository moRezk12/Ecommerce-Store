import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StorefrontLayout } from './storefront-layout';

describe('StorefrontLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StorefrontLayout],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create storefront shell with navbar and footer', () => {
    const fixture = TestBed.createComponent(StorefrontLayout);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-navbar')).toBeTruthy();
    expect(el.querySelector('app-footer')).toBeTruthy();
  });
});
