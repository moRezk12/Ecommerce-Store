import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-rating-stars',
  imports: [],
  templateUrl: './rating-stars.html',
  styleUrl: './rating-stars.css',
})
export class RatingStars {
  readonly rating = input<number>(5);
  readonly reviewCount = input<number | undefined>(undefined);
  readonly size = input<'sm' | 'md'>('sm');

  readonly stars = computed(() => {
    const val = Math.round(this.rating() * 2) / 2;
    return [1, 2, 3, 4, 5].map((index) => ({
      index,
      filled: index <= Math.floor(val),
      half: index === Math.ceil(val) && val % 1 !== 0,
    }));
  });
}
