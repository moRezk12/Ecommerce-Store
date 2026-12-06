import { TestBed } from '@angular/core/testing';
import { ToastService } from '../../../core/services';
import { ToastContainer } from './toast-container';

describe('ToastContainer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastContainer],
    }).compileComponents();
  });

  it('should render active toast notifications', () => {
    const toastService = TestBed.inject(ToastService);
    toastService.success('Item Added', 'Added to cart');

    const fixture = TestBed.createComponent(ToastContainer);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Item Added');
  });
});
