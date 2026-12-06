import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLayout } from './admin-layout';

describe('AdminLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLayout],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render admin sidebar navigation', () => {
    const fixture = TestBed.createComponent(AdminLayout);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('NOVA Admin');
    expect(el.textContent).toContain('Products');
    expect(el.textContent).toContain('Orders');
  });
});
