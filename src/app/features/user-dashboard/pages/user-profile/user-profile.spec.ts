import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../../../core/services';
import { UserProfile } from './user-profile';

describe('UserProfile', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProfile],
    }).compileComponents();
  });

  it('should render profile settings form', () => {
    const auth = TestBed.inject(AuthService);
    auth.loginAsDemoCustomer();

    const fixture = TestBed.createComponent(UserProfile);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Profile Settings');
  });
});
