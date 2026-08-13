import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { BookService } from '../../core/services/book.service';
import {
  Book,
  BOOK_CATEGORIES,
  CATEGORY_ICONS
} from '../../core/models/book.model';

@Component({
  selector: 'app-books',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],

  templateUrl: './books.component.html'
})
export class BooksComponent implements OnInit {

  // =========================
  // Books
  // =========================

  books: Book[] = [];

  searchTerm = '';

  loading = false;

  loadError = '';


  // =========================
  // View Mode
  // =========================

  viewMode: 'categories' | 'list' = 'categories';


  // =========================
  // Categories
  // =========================

  categories = BOOK_CATEGORIES;

  categoryIcons = CATEGORY_ICONS;

  selectedCategory = '';


  // =========================
  // Category Statistics
  // =========================

  categoryStats: Record<string, number> = {};

  totalBooksCount = 0;

  statsLoading = false;

  statsError = '';


  // =========================
  // Pagination
  // =========================

  page = 1;

  pages = 1;

  total = 0;

  limit = 8;


  // =========================
  // Constructor
  // =========================

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}


  // =========================
  // On Init
  // =========================

  ngOnInit(): void {
    this.loadCategoryStats();
  }


  // =========================
  // Load Category Statistics
  // =========================

  loadCategoryStats(): void {

    this.statsLoading = true;

    this.statsError = '';

    this.bookService.getCategoryStats().subscribe({

      next: (stats) => {

        this.categoryStats = stats;

        this.totalBooksCount =
          Object.values(stats).reduce(
            (sum, count) => sum + count,
            0
          );

        this.statsLoading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {

        this.statsLoading = false;

        this.statsError =
          err.error?.message ||
          'Could not load categories.';

        this.cdr.detectChanges();
      }

    });
  }


  // =========================
  // Select Category
  // =========================

  selectCategory(category: string): void {

    this.selectedCategory = category;

    this.searchTerm = '';

    this.viewMode = 'list';

    this.loadBooks(1);
  }


  // =========================
  // Show All Books
  // =========================

  showAllBooks(): void {

    this.selectedCategory = '';

    this.searchTerm = '';

    this.viewMode = 'list';

    this.loadBooks(1);
  }


  // =========================
  // Back To Categories
  // =========================

  backToCategories(): void {

    this.viewMode = 'categories';

    this.searchTerm = '';

    this.selectedCategory = '';

    this.books = [];

    this.loadCategoryStats();
  }


  // =========================
  // Load Books
  // =========================

  loadBooks(page: number = this.page): void {

    this.loading = true;

    this.loadError = '';

    this.bookService
      .getBooks(
        this.searchTerm,
        page,
        this.limit,
        this.selectedCategory
      )
      .subscribe({

        next: (data) => {

          this.books = data.books;

          this.page = data.page;

          this.pages = data.pages;

          this.total = data.total;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (err) => {

          this.loading = false;

          this.loadError =
            err.error?.message ||
            'Could not load books.';

          this.cdr.detectChanges();
        }

      });
  }


  // =========================
  // Search
  // =========================

  onSearch(): void {

    this.selectedCategory = '';

    this.viewMode = 'list';

    this.loadBooks(1);
  }


  // =========================
  // Pagination
  // =========================

  goToPage(p: number): void {

    if (
      p < 1 ||
      p > this.pages ||
      p === this.page
    ) {
      return;
    }

    this.loadBooks(p);
  }


  // =========================
  // Page Numbers
  // =========================

  get pageNumbers(): number[] {

    const windowSize = 5;

    let start = Math.max(
      1,
      this.page - Math.floor(windowSize / 2)
    );

    let end = Math.min(
      this.pages,
      start + windowSize - 1
    );

    start = Math.max(
      1,
      end - windowSize + 1
    );

    const result: number[] = [];

    for (
      let i = start;
      i <= end;
      i++
    ) {
      result.push(i);
    }

    return result;
  }


  // =========================
  // Book Image
  // =========================

  imageUrl(book: Book): string {

    return this.bookService.resolveImageUrl(
      book.coverImage
    );
  }

}