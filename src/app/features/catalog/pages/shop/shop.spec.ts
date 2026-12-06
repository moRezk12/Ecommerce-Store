import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Shop } from './shop';

describe('Shop', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Shop],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render catalog products and filters', () => {
    const fixture = TestBed.createComponent(Shop);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Explore Products');
    expect(el.textContent).toContain('Filters');
  });
});
