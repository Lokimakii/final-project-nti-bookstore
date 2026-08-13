
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Borrowing } from '../models/borrowing.model';

@Injectable({ providedIn: 'root' })
export class BorrowService {
  constructor(private http: HttpClient) {}

  borrowBook(bookId: string): Observable<Borrowing> {
    return this.http.post<Borrowing>(`${environment.apiUrl}/borrow/${bookId}`, {});
  }

  getMyBooks(): Observable<Borrowing[]> {
    return this.http.get<Borrowing[]>(`${environment.apiUrl}/borrow/my-books`);
  }

  returnBook(borrowId: string): Observable<Borrowing> {
    return this.http.post<Borrowing>(`${environment.apiUrl}/return/${borrowId}`, {});
  }
}


