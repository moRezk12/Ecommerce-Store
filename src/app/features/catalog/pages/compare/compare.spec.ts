import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Compare } from './compare';

describe('Compare', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Compare],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render compare products page', () => {
    const fixture = TestBed.createComponent(Compare);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Compare Products');
  });
});
