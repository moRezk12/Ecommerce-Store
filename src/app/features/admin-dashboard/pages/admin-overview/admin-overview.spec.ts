import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminOverview } from './admin-overview';

describe('AdminOverview', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOverview],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render KPI metrics and revenue chart', () => {
    const fixture = TestBed.createComponent(AdminOverview);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Store Analytics Overview');
    expect(el.textContent).toContain('Total Revenue');
  });
});
