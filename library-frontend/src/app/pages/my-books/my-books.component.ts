
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BorrowService } from '../../core/services/borrow.service';
import { BookService } from '../../core/services/book.service';
import { Borrowing } from '../../core/models/borrowing.model';

@Component({
  selector: 'app-my-books',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-books.component.html',
})
export class MyBooksComponent implements OnInit {
  borrowings: Borrowing[] = [];
  loading = false;
  loadError = '';
  returningId = '';

  constructor(
    private borrowService: BorrowService,
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.loadError = '';
    this.borrowService.getMyBooks().subscribe({
      next: (data) => {
        this.borrowings = data;
        this.loading = false;
        this.cdr.detectChanges(); // force the screen to refresh right now, no matter what
      },
      error: (err) => {
        this.loading = false;
        this.loadError = err.error?.message || 'Could not load your books.';
        this.cdr.detectChanges();
      },
    });
  }

  returnBook(borrowing: Borrowing) {
    this.returningId = borrowing._id;
    this.borrowService.returnBook(borrowing._id).subscribe({
      next: () => {
        this.returningId = '';
        this.load(); // refresh the list so it shows "returned"
      },
      error: () => {
        this.returningId = '';
        this.cdr.detectChanges();
      },
    });
  }

  imageUrl(borrowing: Borrowing): string {
    return this.bookService.resolveImageUrl(borrowing.book?.coverImage);
  }
}


