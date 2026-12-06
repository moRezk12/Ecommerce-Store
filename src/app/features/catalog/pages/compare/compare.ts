import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService, CompareService } from '../../../../core/services';
import { RatingStars } from '../../../../shared/components/rating-stars/rating-stars';

@Component({
  selector: 'app-compare',
  imports: [RouterLink, CurrencyPipe, RatingStars],
  templateUrl: './compare.html',
  styleUrl: './compare.css',
})
export class Compare {
  protected readonly compareService = inject(CompareService);
  protected readonly cartService = inject(CartService);
}
