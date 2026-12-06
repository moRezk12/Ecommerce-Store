import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../../core/services';
import { UserOverview } from './user-overview';

describe('UserOverview', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserOverview],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should display user stats and recent orders', () => {
    const auth = TestBed.inject(AuthService);
    auth.loginAsDemoCustomer();

    const fixture = TestBed.createComponent(UserOverview);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Alex Morgan');
    expect(el.textContent).toContain('Loyalty Points');
  });
});
