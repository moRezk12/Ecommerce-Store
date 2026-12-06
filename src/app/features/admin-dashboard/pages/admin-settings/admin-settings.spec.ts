import { TestBed } from '@angular/core/testing';
import { AdminSettings } from './admin-settings';

describe('AdminSettings', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSettings],
    }).compileComponents();
  });

  it('should render store settings form', () => {
    const fixture = TestBed.createComponent(AdminSettings);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Store Settings');
  });
});
