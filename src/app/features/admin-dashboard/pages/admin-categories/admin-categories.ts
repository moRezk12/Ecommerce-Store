import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryService, ToastService } from '../../../../core/services';

@Component({
  selector: 'app-admin-categories',
  imports: [FormsModule],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css',
})
export class AdminCategories {
  protected readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);

  protected readonly showAdd = signal(false);
  protected readonly name = signal('');
  protected readonly description = signal('');

  create(): void {
    if (!this.name().trim()) {
      this.toastService.error('Missing Name', 'Category name is required.');
      return;
    }
    this.categoryService.createCategory({
      name: this.name(),
      description: this.description() || 'Curated collection',
    });
    this.name.set('');
    this.description.set('');
    this.showAdd.set(false);
    this.toastService.success('Category Created');
  }
}
