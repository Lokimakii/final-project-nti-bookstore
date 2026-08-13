import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { BorrowService } from '../../core/services/borrow.service';
import { AuthService } from '../../core/services/auth.service';
import { Book } from '../../core/models/book.model';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './book-details.component.html',
})
export class BookDetailsComponent implements OnInit {
  book?: Book;
  message = '';
  error = '';
  borrowing = false;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private borrowService: BorrowService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.bookService.getBookById(id).subscribe({
      next: (book) => {
        this.book = book;
        this.loading = false;
        this.cdr.detectChanges(); // force the screen to refresh right now, no matter what
      },
      error: (err) => {
        this.error = err.error?.message || 'Could not load this book.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  borrow() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.borrowing = true;
    this.error = '';
    this.borrowService.borrowBook(this.book!._id).subscribe({
      next: () => {
        this.borrowing = false;
        this.message = 'Book borrowed successfully!';
        this.book!.availableCopies -= 1; // update UI immediately
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.borrowing = false;
        this.error = err.error?.message || 'Could not borrow this book';
        this.cdr.detectChanges();
      },
    });
  }

  imageUrl(): string {
    return this.bookService.resolveImageUrl(this.book?.coverImage);
  }
}
