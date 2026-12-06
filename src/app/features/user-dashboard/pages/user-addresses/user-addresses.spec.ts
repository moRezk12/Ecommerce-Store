import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../../../core/services';
import { UserAddresses } from './user-addresses';

describe('UserAddresses', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserAddresses],
    }).compileComponents();
  });

  it('should render user saved addresses', () => {
    const auth = TestBed.inject(AuthService);
    auth.loginAsDemoCustomer();

    const fixture = TestBed.createComponent(UserAddresses);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Saved Addresses');
    expect(el.textContent).toContain('742 Evergreen Terrace');
  });
});
