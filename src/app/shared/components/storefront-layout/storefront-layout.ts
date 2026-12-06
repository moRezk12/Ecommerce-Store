import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CartDrawer } from '../cart-drawer/cart-drawer';
import { Footer } from '../footer/footer';
import { Navbar } from '../navbar/navbar';
import { QuickViewModal } from '../quick-view-modal/quick-view-modal';

@Component({
  selector: 'app-storefront-layout',
  imports: [RouterOutlet, Navbar, Footer, CartDrawer, QuickViewModal],
  templateUrl: './storefront-layout.html',
  styleUrl: './storefront-layout.css',
})
export class StorefrontLayout {}
