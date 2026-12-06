import { TestBed } from '@angular/core/testing';
import { AdminCustomers } from './admin-customers';

describe('AdminCustomers', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCustomers],
    }).compileComponents();
  });

  it('should render customers directory', () => {
    const fixture = TestBed.createComponent(AdminCustomers);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Customers Directory');
    expect(el.textContent).toContain('Alex Morgan');
  });
});
