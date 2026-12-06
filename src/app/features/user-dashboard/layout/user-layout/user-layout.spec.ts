import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserLayout } from './user-layout';

describe('UserLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserLayout],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render customer navigation sidebar', () => {
    const fixture = TestBed.createComponent(UserLayout);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('My Orders');
    expect(el.textContent).toContain('Saved Addresses');
  });
});
