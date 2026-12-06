import { TestBed } from '@angular/core/testing';
import { AdminCategories } from './admin-categories';

describe('AdminCategories', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCategories],
    }).compileComponents();
  });

  it('should render store categories', () => {
    const fixture = TestBed.createComponent(AdminCategories);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Categories');
    expect(el.textContent).toContain('Audio & Sound');
  });
});
