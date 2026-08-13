import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Controls the collapsed nav-links panel on small screens (hamburger menu).
  mobileOpen = signal(false);

  constructor(public authService: AuthService) {}

  toggleMenu() {
    this.mobileOpen.set(!this.mobileOpen());
  }

  closeMenu() {
    this.mobileOpen.set(false);
  }
}