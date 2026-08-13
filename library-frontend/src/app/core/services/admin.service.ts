import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardStats } from '../models/dashboard-stats.model';

const REQUEST_TIMEOUT_MS = 10000;

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${environment.apiUrl}/admin/stats`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((err) => {
        if (err?.name === 'TimeoutError') {
          return throwError(() => ({
            error: { message: 'Server is taking too long to respond. Please try again.' },
          }));
        }
        return throwError(() => err);
      })
    );
  }
}
