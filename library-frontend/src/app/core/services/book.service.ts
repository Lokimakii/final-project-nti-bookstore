import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Book, PaginatedBooks } from '../models/book.model';

const REQUEST_TIMEOUT_MS = 10000;

@Injectable({ providedIn: 'root' })
export class BookService {
  private baseUrl = `${environment.apiUrl}/books`;

  constructor(private http: HttpClient) {}

  getBooks(search?: string, page = 1, limit = 8, category?: string): Observable<PaginatedBooks> {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    params.set('page', String(page));
    params.set('limit', String(limit));

    return this.http.get<PaginatedBooks>(`${this.baseUrl}?${params.toString()}`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

  // Number of books per category, for the "Browse by Category" cards
  getCategoryStats(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.baseUrl}/categories/stats`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

  getBookById(id: string): Observable<Book> {
    return this.http.get<Book>(`${this.baseUrl}/${id}`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

  private toFormData(book: Partial<Book>, imageFile?: File | null): FormData {
    const formData = new FormData();
    if (book.title !== undefined) formData.append('title', book.title);
    if (book.author !== undefined) formData.append('author', book.author);
    if (book.description !== undefined) formData.append('description', book.description);
    if (book.category !== undefined) formData.append('category', book.category);
    if (book.totalCopies !== undefined) formData.append('totalCopies', String(book.totalCopies));
    if (imageFile) formData.append('image', imageFile);
    return formData;
  }

  createBook(book: Partial<Book>, imageFile?: File | null): Observable<Book> {
    return this.http.post<Book>(this.baseUrl, this.toFormData(book, imageFile)).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

  updateBook(id: string, book: Partial<Book>, imageFile?: File | null): Observable<Book> {
    return this.http.put<Book>(`${this.baseUrl}/${id}`, this.toFormData(book, imageFile)).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

  deleteBook(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => throwError(() => this.friendlyError(err)))
    );
  }

resolveImageUrl(coverImage?: string): string {
  if (!coverImage) return '/book-placeholder.svg';
  if (coverImage.startsWith('http://') || coverImage.startsWith('https://')) {
    return coverImage; // external URL (e.g. Open Library covers) - use as-is
  }
  return `${environment.apiUrl}${coverImage}`;
}

  private friendlyError(err: any) {
    if (err?.name === 'TimeoutError') {
      return { error: { message: 'Server is taking too long to respond. Please try again.' } };
    }
    return err;
  }
}