import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { Book, BOOK_CATEGORIES } from '../../core/models/book.model';

@Component({
  selector: 'app-admin-books',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-books.component.html',
})
export class AdminBooksComponent implements OnInit {
  books: Book[] = [];
  editingId: string | null = null; // null = adding a new book, otherwise editing this book's id
  error = '';
  loadError = '';        // set if the initial list fails/times out - shows a Retry button instead of endless "Loading..."
  loading = false;       // true while the initial list is loading
  submitting = false;    // true while add/edit request is in flight (prevents double-submit)

  categories = BOOK_CATEGORIES;

  // Pagination for the admin table too, so a big catalog doesn't render
  // hundreds of rows at once.
  page = 1;
  pages = 1;
  total = 0;
  limit = 8;

  // Cover image handling for the add/edit form
  selectedFile: File | null = null;
  imagePreview: string | null = null; // local preview of a newly selected file
  existingImageUrl: string | null = null; // current cover when editing, shown until replaced

  form: ReturnType<FormBuilder['group']>;

  constructor(
    private fb: FormBuilder,
    private bookService: BookService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      description: [''],
      category: ['Other', Validators.required],
      totalCopies: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks(page: number = this.page) {
    this.loading = true;
    this.loadError = '';
    this.bookService.getBooks(undefined, page, this.limit).subscribe({
      next: (data) => {
        this.books = data.books;
        this.page = data.page;
        this.pages = data.pages;
        this.total = data.total;
        this.loading = false;
        this.cdr.detectChanges(); // force the screen to refresh right now, no matter what
      },
      error: (err) => {
        this.loading = false;
        this.loadError = err.error?.message || 'Could not load books.';
        this.cdr.detectChanges();
      },
    });
  }

  goToPage(p: number) {
    if (p < 1 || p > this.pages || p === this.page) return;
    this.loadBooks(p);
  }

  // Helps Angular reuse existing <tr> elements instead of destroying/recreating
  // the whole table every time `books` is reassigned (this was the main cause
  // of the "disappears then reappears" flicker).
  trackByBookId(_index: number, book: Book): string {
    return book._id;
  }

  imageUrl(book: Book): string {
    return this.bookService.resolveImageUrl(book.coverImage);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.selectedFile = file;

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    } else {
      this.imagePreview = null;
    }
  }

  startEdit(book: Book) {
    this.editingId = book._id;
    this.selectedFile = null;
    this.imagePreview = null;
    this.existingImageUrl = book.coverImage ? this.imageUrl(book) : null;
    this.form.patchValue({
      title: book.title,
      author: book.author,
      description: book.description,
      category: book.category,
      totalCopies: book.totalCopies,
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.selectedFile = null;
    this.imagePreview = null;
    this.existingImageUrl = null;
    this.form.reset({ title: '', author: '', description: '', category: 'Other', totalCopies: 1 });
  }

  onSubmit() {
    if (this.form.invalid || this.submitting) return;
    this.error = '';
    this.submitting = true;
    const payload = this.form.value;

    if (this.editingId) {
      const id = this.editingId;
      this.bookService.updateBook(id, payload, this.selectedFile).subscribe({
        next: (updated) => {
          // Replace the edited book in place - no full reload needed.
          const index = this.books.findIndex((b) => b._id === id);
          if (index !== -1) {
            this.books = [
              ...this.books.slice(0, index),
              updated,
              ...this.books.slice(index + 1),
            ];
          }
          this.submitting = false;
          this.cancelEdit();
        },
        error: (err) => {
          this.submitting = false;
          this.error = err.error?.message || 'Something went wrong';
        },
      });
    } else {
      this.bookService.createBook(payload, this.selectedFile).subscribe({
        next: () => {
          // Reload the current page from the server so pagination totals stay correct.
          this.submitting = false;
          this.cancelEdit();
          this.loadBooks(1);
        },
        error: (err) => {
          this.submitting = false;
          this.error = err.error?.message || 'Something went wrong';
        },
      });
    }
  }

  deleteBook(book: Book) {
    if (!confirm(`Delete "${book.title}"?`)) return;
    this.bookService.deleteBook(book._id).subscribe({
      next: () => {
        // If we just deleted the last book on this page (and it's not page 1), step back a page.
        const nextPage = this.books.length === 1 && this.page > 1 ? this.page - 1 : this.page;
        this.loadBooks(nextPage);
      },
    });
  }
}