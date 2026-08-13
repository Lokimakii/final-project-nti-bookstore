import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { BookService } from '../../core/services/book.service';
import { DashboardStats } from '../../core/models/dashboard-stats.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;
  loadError = '';

  constructor(
    private adminService: AdminService,
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.loadError = '';
    this.adminService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.loadError = err.error?.message || 'Could not load dashboard stats.';
        this.cdr.detectChanges();
      },
    });
  }

  // Used for the "available vs borrowed copies" progress bar
  get availablePercent(): number {
    if (!this.stats || this.stats.totalCopies === 0) return 0;
    return Math.round((this.stats.availableCopies / this.stats.totalCopies) * 100);
  }

  imageUrl(coverImage?: string): string {
    return this.bookService.resolveImageUrl(coverImage);
  }
}
